const API_KEY = "2cdcec1a258db8aeffc8017f7b90a47f";
const city = "Hanoi";

let currentWeatherData;
let forecastData;

/* CURRENT WEATHER */

async function loadCurrentWeather() {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;

  const response = await fetch(url);

  const data = await response.json();

  currentWeatherData = data;

  displayCurrentWeather();
}

function displayCurrentWeather() {
  const data = currentWeatherData;

  document.getElementById("city").innerText =
    data.name + ", " + data.sys.country;

  document.getElementById("temperature").innerText =
    Math.round(data.main.temp) + "°C";

  document.getElementById("description").innerText =
    data.weather[0].description;

  document.getElementById("humidity").innerText = data.main.humidity + "%";

  document.getElementById("wind").innerText = data.wind.speed + " m/s";

  document.getElementById("precipitation").innerText =
    (data.rain?.["1h"] || 0) + " mm";

  const icon = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

  document.getElementById("weather-icon").src = icon;
}

loadCurrentWeather();

async function loadWeather() {
  const url = `https://api.openweathermap.org/data/2.5/forecast?q=Hanoi&appid=2cdcec1a258db8aeffc8017f7b90a47f&units=metric`;

  const response = await fetch(url);

  const data = await response.json();

  console.log(data);

  displayHourly(data.list);

  displayWeekly(data.list);
}

loadWeather();

/* -------- HOURLY WEATHER -------- */

function displayHourly(list) {
  const container = document.getElementById("hourly-weather");

  container.innerHTML = "";

  for (let i = 0; i < 8; i++) {
    const item = list[i];

    const time = new Date(item.dt * 1000).toLocaleTimeString("en-US", {
      hour: "numeric",
      hour12: true,
    });

    const wind = Math.round(item.wind.speed);

    const icon = `https://openweathermap.org/img/wn/${item.weather[0].icon}.png`;

    const card = `
<div class="hour-card">

<p>${time}</p>

<p>${wind} m/s</p>

<img src="${icon}" />

</div>
`;

    container.innerHTML += card;
  }
}

/* -------- WEEKLY WEATHER -------- */

function displayWeekly(list) {
  const container = document.getElementById("weekly-weather");

  container.innerHTML = "";

  const days = {};

  list.forEach((item) => {
    const date = new Date(item.dt * 1000);

    const day = date.toLocaleDateString("en-US", { weekday: "short" });

    if (!days[day]) {
      days[day] = item;
    }
  });

  Object.keys(days)
    .slice(0, 7)
    .forEach((day) => {
      const item = days[day];

      const max = Math.round(item.main.temp_max);

      const min = Math.round(item.main.temp_min);

      const icon = `https://openweathermap.org/img/wn/${item.weather[0].icon}.png`;

      const card = `
<div class="day">

<p>${day}</p>

<img src="${icon}" />

<p>${max}° / ${min}°</p>

</div>
`;

      container.innerHTML += card;
    });
}

const tabs = document.querySelectorAll(".tab");

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");

    showTabData(tab.dataset.tab);
  });
});

function changeWeatherMode(type) {
  if (type === "temperature") {
    document.getElementById("hourly-weather").style.display = "flex";
  }

  if (type === "wind") {
    document.querySelectorAll(".hour-card p:nth-child(2)").forEach((el) => {
      el.innerText = el.innerText;
    });
  }

  if (type === "precipitation") {
    document.querySelectorAll(".hour-card p:nth-child(2)").forEach((el) => {
      el.innerText = Math.floor(Math.random() * 50) + "%";
    });
  }
}

function showTabData(type) {
  const data = currentWeatherData;

  const box = document.getElementById("tab-extra-data");

  if (type === "precipitation") {
    box.innerHTML = `
<h3>Precipitation</h3>
<p>Rain volume: ${data.rain?.["1h"] || 0} mm</p>
`;
  } else if (type === "wind") {
    box.innerHTML = `
<h3>Wind</h3>
<p>Speed: ${data.wind.speed} m/s</p>
<p>Direction: ${data.wind.deg}°</p>
`;
  } else if (type === "air") {
    loadAirQuality();
  } else if (type === "uv") {
    loadUV();
  } else if (type === "sun") {
    const sunrise = new Date(data.sys.sunrise * 1000).toLocaleTimeString(
      "en-US",
      { hour: "2-digit", minute: "2-digit" },
    );

    const sunset = new Date(data.sys.sunset * 1000).toLocaleTimeString(
      "en-US",
      { hour: "2-digit", minute: "2-digit" },
    );

    box.innerHTML = `
<h3>Sunrise & Sunset</h3>
<p>Sunrise: ${sunrise}</p>
<p>Sunset: ${sunset}</p>
`;
  } else {
    box.innerHTML = "";
  }
}

async function loadAirQuality() {
  const lat = currentWeatherData.coord.lat;
  const lon = currentWeatherData.coord.lon;

  const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`;

  const response = await fetch(url);
  const data = await response.json();

  const aqi = data.list[0].main.aqi;

  const levels = ["Good", "Fair", "Moderate", "Poor", "Very Poor"];

  document.getElementById("tab-extra-data").innerHTML = `
<h3>Air Quality</h3>
<p>AQI Level: ${levels[aqi - 1]}</p>
`;
}

async function loadUV() {
  const lat = currentWeatherData.coord.lat;
  const lon = currentWeatherData.coord.lon;

  const url = `https://api.openweathermap.org/data/2.5/onecall?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

  const response = await fetch(url);
  const data = await response.json();

  const uv = data.current.uvi;

  document.getElementById("tab-extra-data").innerHTML = `
<h3>UV Index</h3>
<p>UV Level: ${uv}</p>
`;
}
