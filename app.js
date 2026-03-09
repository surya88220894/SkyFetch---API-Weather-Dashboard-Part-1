document.addEventListener("DOMContentLoaded", function () {

function WeatherApp(apiKey) {

this.apiKey = apiKey;

this.apiUrl = "https://api.openweathermap.org/data/2.5/weather";
this.forecastUrl = "https://api.openweathermap.org/data/2.5/forecast";

this.searchBtn = document.getElementById("search-btn");
this.cityInput = document.getElementById("city-input");
this.weatherDisplay = document.getElementById("weather-display");

this.recentSearchesSection =
document.getElementById("recent-searches-section");

this.recentSearchesContainer =
document.getElementById("recent-searches-container");

this.recentSearches = [];
this.maxRecentSearches = 5;

this.init();
}

/* INIT */

WeatherApp.prototype.init = function () {

this.searchBtn.addEventListener(
"click",
this.handleSearch.bind(this)
);

this.cityInput.addEventListener("keypress", function (e) {
if (e.key === "Enter") {
this.handleSearch();
}
}.bind(this));

this.loadRecentSearches();
this.loadLastCity();

const clearBtn = document.getElementById("clear-history-btn");

if (clearBtn) {
clearBtn.addEventListener(
"click",
this.clearHistory.bind(this)
);
}

};

/* SEARCH */

WeatherApp.prototype.handleSearch = function () {

const city = this.cityInput.value.trim();

if (!city) {
this.showError("Please enter a city name");
return;
}

this.getWeather(city);
this.cityInput.value = "";

};

/* WEATHER FETCH */

WeatherApp.prototype.getWeather = async function (city) {

this.showLoading();

try {

const currentURL =
`${this.apiUrl}?q=${city}&appid=${this.apiKey}&units=metric`;

const [weather, forecast] = await Promise.all([
axios.get(currentURL),
this.getForecast(city)
]);

this.displayWeather(weather.data);
this.displayForecast(forecast);

this.saveRecentSearch(city);

localStorage.setItem("lastCity", city);

} catch (error) {

console.error(error);
this.showError("City not found");

}

};

/* FORECAST FETCH */

WeatherApp.prototype.getForecast = async function (city) {

const url =
`${this.forecastUrl}?q=${city}&appid=${this.apiKey}&units=metric`;

const response = await axios.get(url);

return response.data;

};

/* DISPLAY WEATHER */

WeatherApp.prototype.displayWeather = function (data) {

const icon = data.weather[0].icon;

const iconUrl =
`https://openweathermap.org/img/wn/${icon}@2x.png`;

const html = `

<div class="weather-info">

<h2>${data.name}</h2>

<img src="${iconUrl}">

<h1>${Math.round(data.main.temp)}°C</h1>

<p>${data.weather[0].description}</p>

</div>

`;

this.weatherDisplay.innerHTML = html;

};

/* FORECAST PROCESS */

WeatherApp.prototype.processForecastData = function (data) {

const filtered = data.list.filter(item =>
item.dt_txt.includes("12:00:00")
);

return filtered.slice(0, 5);

};

/* DISPLAY FORECAST */

WeatherApp.prototype.displayForecast = function (data) {

const days = this.processForecastData(data);

const cards = days.map(day => {

const date = new Date(day.dt * 1000);

const name = date.toLocaleDateString("en-US", {
weekday: "short"
});

const icon = day.weather[0].icon;

const iconUrl =
`https://openweathermap.org/img/wn/${icon}@2x.png`;

return `

<div class="forecast-card">

<h4>${name}</h4>

<img src="${iconUrl}">

<p>${Math.round(day.main.temp)}°C</p>

<p>${day.weather[0].description}</p>

</div>

`;

}).join("");

const section = `

<div class="forecast-section">

<h3>5-Day Forecast</h3>

<div class="forecast-container">

${cards}

</div>

</div>

`;

this.weatherDisplay.innerHTML += section;

};

/* LOADING */

WeatherApp.prototype.showLoading = function () {

this.weatherDisplay.innerHTML =
"<div class='loading'>Loading...</div>";

};

/* ERROR */

WeatherApp.prototype.showError = function (message) {

this.weatherDisplay.innerHTML =
"<div class='error'>" + message + "</div>";

};

/* WELCOME */

WeatherApp.prototype.showWelcome = function () {

this.weatherDisplay.innerHTML =
"<p>Search for a city to see weather 🌍</p>";

};

/* LOCAL STORAGE */

WeatherApp.prototype.loadRecentSearches = function () {

const saved = localStorage.getItem("recentSearches");

if (saved) {
this.recentSearches = JSON.parse(saved);
}

this.displayRecentSearches();

};

WeatherApp.prototype.saveRecentSearch = function (city) {

const name =
city.charAt(0).toUpperCase() +
city.slice(1).toLowerCase();

const index = this.recentSearches.indexOf(name);

if (index > -1) {
this.recentSearches.splice(index, 1);
}

this.recentSearches.unshift(name);

if (this.recentSearches.length > this.maxRecentSearches) {
this.recentSearches.pop();
}

localStorage.setItem(
"recentSearches",
JSON.stringify(this.recentSearches)
);

this.displayRecentSearches();

};

WeatherApp.prototype.displayRecentSearches = function () {

if (!this.recentSearchesContainer) return;

this.recentSearchesContainer.innerHTML = "";

if (this.recentSearches.length === 0) {

if (this.recentSearchesSection)
this.recentSearchesSection.style.display = "none";

return;

}

this.recentSearchesSection.style.display = "block";

this.recentSearches.forEach(function (city) {

const btn = document.createElement("button");

btn.className = "recent-search-btn";
btn.textContent = city;

btn.addEventListener("click", function () {

this.cityInput.value = city;
this.getWeather(city);

}.bind(this));

this.recentSearchesContainer.appendChild(btn);

}.bind(this));

};

/* LOAD LAST CITY */

WeatherApp.prototype.loadLastCity = function () {

const lastCity = localStorage.getItem("lastCity");

if (lastCity) {
this.getWeather(lastCity);
} else {
this.showWelcome();
}

};

/* CLEAR HISTORY */

WeatherApp.prototype.clearHistory = function () {

if (confirm("Clear all recent searches?")) {

this.recentSearches = [];

localStorage.removeItem("recentSearches");

this.displayRecentSearches();

}

};

/* START APP */

const app = new WeatherApp("64053436d20e87de2eafe6ecf84e5473");

});