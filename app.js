function WeatherApp(apiKey){

this.apiKey = apiKey;

this.apiUrl = "https://api.openweathermap.org/data/2.5/weather";
this.forecastUrl = "https://api.openweathermap.org/data/2.5/forecast";

this.searchBtn = document.getElementById("search-btn");
this.cityInput = document.getElementById("city-input");
this.weatherDisplay = document.getElementById("weather-display");

this.init();
}

WeatherApp.prototype.init = function(){

this.searchBtn.addEventListener(
"click",
this.handleSearch.bind(this)
);

this.cityInput.addEventListener("keypress",(e)=>{
if(e.key==="Enter"){
this.handleSearch();
}
});

this.showWelcome();
};

WeatherApp.prototype.showWelcome = function(){

this.weatherDisplay.innerHTML=
"<p>Enter a city to check weather</p>";

};

WeatherApp.prototype.handleSearch = function(){

const city=this.cityInput.value.trim();

if(!city){
this.showError("Please enter a city");
return;
}

this.getWeather(city);
};

WeatherApp.prototype.showLoading=function(){

this.weatherDisplay.innerHTML=
"<div class='loading'>Loading...</div>";

};

WeatherApp.prototype.showError=function(message){

this.weatherDisplay.innerHTML=
"<div class='error'>"+message+"</div>";

};

WeatherApp.prototype.getForecast = async function(city){

const url=
`${this.forecastUrl}?q=${city}&appid=${this.apiKey}&units=metric`;

const response=await axios.get(url);

return response.data;

};

WeatherApp.prototype.getWeather = async function(city){

this.showLoading();

try{

const currentURL=
`${this.apiUrl}?q=${city}&appid=${this.apiKey}&units=metric`;

const [weather,forecast]=await Promise.all([
axios.get(currentURL),
this.getForecast(city)
]);

this.displayWeather(weather.data);

this.displayForecast(forecast);

}catch(error){

this.showError("City not found");

}

};

WeatherApp.prototype.displayWeather=function(data){

const icon=data.weather[0].icon;

const iconUrl=
`https://openweathermap.org/img/wn/${icon}@2x.png`;

const html=`

<div class="weather-info">

<h2>${data.name}</h2>

<img src="${iconUrl}">

<h1>${Math.round(data.main.temp)}°C</h1>

<p>${data.weather[0].description}</p>

</div>

`;

this.weatherDisplay.innerHTML=html;

};

WeatherApp.prototype.processForecastData=function(data){

const filtered=data.list.filter(item=>{
return item.dt_txt.includes("12:00:00");
});

return filtered.slice(0,5);
};

WeatherApp.prototype.displayForecast=function(data){

const days=this.processForecastData(data);

const cards=days.map(day=>{

const date=new Date(day.dt*1000);

const name=date.toLocaleDateString("en-US",{weekday:"short"});

const icon=day.weather[0].icon;

const iconUrl=
`https://openweathermap.org/img/wn/${icon}@2x.png`;

return`

<div class="forecast-card">

<h4>${name}</h4>

<img src="${iconUrl}">

<p>${Math.round(day.main.temp)}°C</p>

<p>${day.weather[0].description}</p>

</div>

`;

}).join("");

const section=`

<div class="forecast-section">

<h3>5-Day Forecast</h3>

<div class="forecast-container">

${cards}

</div>

</div>

`;

this.weatherDisplay.innerHTML+=section;

};

const app=new WeatherApp("64053436d20e87de2eafe6ecf84e5473");