const API_KEY = "1a0561eae61f6c457dbdf23a40434bd1";
const BASE_URL = `https://api.openweathermap.org/data/2.5`;
const CURRENT_WEATHER_URL = `${BASE_URL}/weather`;
const FORECAST_URL = `${BASE_URL}/forecast`;

const cityInput = document.getElementById("cityInput");
const searchButton = document.getElementById("searchBtn");

const cityName = document.getElementById("cityName");
const humidity = document.getElementById("humidity");
const temperature = document.getElementById("temp");
const loading = document.getElementById("loading");
const error = document.getElementById("error");
const date = document.getElementById("date");
const description = document.getElementById("description");
const weatherIcon = document.getElementById("weatherIcon");
const feelsLike = document.getElementById("feelsLike");
const windSpeed = document.getElementById("windSpeed");
const pressure = document.getElementById("pressure");
const forecast = document.getElementById("forecast");


function getCelsius(kelvins) {
  return Math.round(kelvins - 273.15);
}

function getWeatherIcon(iconCode) {
  return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
}

function getCurrentDate() {
  const currentDate = new Date();
  const options = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  return currentDate.toLocaleDateString("ru-RU", options);
}

function formatForecastDate(dateString) {
  const date = new Date(dateString);
  const options = {
    weekday: "short",
    month: "short",
    day: "numeric",
  };
  return date.toLocaleDateString("ru-RU", options);
}

function showLoading() {
  loading.classList.remove("hidden");
}

function hideLoading() {
  loading.classList.add("hidden");
}

function showError(message) {
  error.textContent = message;
  error.classList.remove("hidden");
}

function hideError() {
  error.classList.add("hidden");
}

function displayCurrentWeather(data) {
  cityName.textContent = `${data.name}, ${data.sys.country}`;
  date.textContent = getCurrentDate();
  description.textContent = data.weather[0].description;
  temperature.textContent = `${getCelsius(data.main.temp)}°C`;
  weatherIcon.src = getWeatherIcon(data.weather[0].icon);
  weatherIcon.alt = data.weather[0].description;
  feelsLike.textContent = `${getCelsius(data.main.feels_like)}°C`;
  humidity.textContent = `${data.main.humidity}%`;
  windSpeed.textContent = `${data.wind.speed} м/с`;
  pressure.textContent = `${data.main.pressure} гПа`;
}

function displayForecastFiveDays(data) {
  forecast.innerHTML = "";

  const dailyForecasts = data.list.filter((e) => e.dt_txt.includes("12:00:00"));
  const fiveDayForecast = dailyForecasts.slice(0, 5);

  fiveDayForecast.forEach((el) => {
    const forecastDay = document.createElement("div");
    forecastDay.className = "forecast-day";

    const dateFormatted = formatForecastDate(el.dt_txt);
    const temperature = getCelsius(el.main.temp);
    const desc = el.weather[0].description;
    const iconUrl = getWeatherIcon(el.weather[0].icon);

    forecastDay.innerHTML = `
    <div class="forecast-date">${dateFormatted}</div>
    <img src="${iconUrl}" alt="${desc}" class="forecast-icon">
    <div class="forecast-temp">${temperature}°C</div>
    <div class="forecast-desc">${desc}</div>
  `;
    forecast.appendChild(forecastDay);
  });
}

async function getWeather(city) {
  try {
    showLoading();
    hideError();

    const currentWeatherUrl = `${CURRENT_WEATHER_URL}?q=${city}&appid=${API_KEY}&lang=ru`;
    const forecastUrl = `${FORECAST_URL}?q=${city}&appid=${API_KEY}&lang=ru`;

    const [currentResponse, forecastResponse] = await Promise.all([
      fetch(currentWeatherUrl),
      fetch(forecastUrl),
    ]);

    if (!currentResponse.ok || !forecastResponse.ok) {
      throw new Error("Город не найден. Проверьте правильность написания.");
    }

    const currentData = await currentResponse.json();
    const forecastData = await forecastResponse.json();

    displayCurrentWeather(currentData);
    displayForecastFiveDays(forecastData);

    hideLoading();
  } catch (err) {
    hideLoading();
    showError(err.message || "Произошла ошибка при загрузке данных");
  }
}

function handleSearch() {
  const city = cityInput.value.trim();
  if (city === "") {
    showError("Пожалуйста, введите название города");
    return;
  }
  getWeather(city);
  saveSearchCity(city);
}

searchButton.addEventListener("click", handleSearch);

cityInput.addEventListener("keypress", (event) => {
  if (event.key === "Enter") {
    handleSearch();
  }
});

function saveSearchCity(city) {
  localStorage.setItem("city", city);
}

function loadFromLocalStorage() {
  const savedCity = localStorage.getItem("city");
  if (savedCity) {
    getWeather(savedCity);
  }
}

document.addEventListener("DOMContentLoaded", loadFromLocalStorage);
