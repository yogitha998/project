// === Your OpenWeatherMap API Key ===
const apiKey = "024809067380a5f38d82cd11241858f5"; // <-- Replace with your API key

// DOM Elements
const cityEl = document.getElementById("city");
const tempEl = document.getElementById("temp");
const descEl = document.getElementById("desc");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");
const forecastEl = document.getElementById("forecast");
const weatherEffect = document.getElementById("weatherEffect");
const correctionMsgEl = document.getElementById("correctionMsg");

const majorIndianCities = ["Hyderabad","Mumbai","Delhi","Bangalore","Chennai",
"Kolkata","Pune","Ahmedabad","Jaipur","Lucknow","Kanpur","Nagpur",
"Visakhapatnam","Indore","Thane","Bhopal","Patna","Vadodara","Ghaziabad","Ludhiana"];

function findClosestCity(input) {
  input = input.toLowerCase();
  let closestCity = null, minDistance = Infinity;
  majorIndianCities.forEach(city => {
    const distance = levenshteinDistance(input, city.toLowerCase());
    if(distance < minDistance) { minDistance = distance; closestCity = city; }
  });
  return minDistance <= 3 ? closestCity : input;
}

function levenshteinDistance(a, b) {
  const matrix = Array.from({length: b.length+1}, (_, i) => [i]);
  for(let j=0;j<=a.length;j++) matrix[0][j]=j;
  for(let i=1;i<=b.length;i++){
    for(let j=1;j<=a.length;j++){
      if(b[i-1]===a[j-1]) matrix[i][j]=matrix[i-1][j-1];
      else matrix[i][j]=Math.min(matrix[i-1][j-1]+1, matrix[i][j-1]+1, matrix[i-1][j]+1);
    }
  }
  return matrix[b.length][a.length];
}

// Search & locate
document.getElementById("searchBtn").addEventListener("click",()=>{
  let cityInput=document.getElementById("cityInput").value.trim();
  let correctedCity=findClosestCity(cityInput);
  if(majorIndianCities.some(c=>c.toLowerCase()===correctedCity.toLowerCase())) correctedCity+=",IN";
  if(cityInput.toLowerCase()!==correctedCity.replace(",IN","").toLowerCase()){
    correctionMsgEl.textContent=`Showing results for ${correctedCity.replace(",IN","")}`;
    correctionMsgEl.style.opacity=1;
    setTimeout(()=>{correctionMsgEl.style.opacity=0;},3000);
  }else correctionMsgEl.textContent="";
  if(correctedCity) getWeatherByCity(correctedCity);
});

document.getElementById("locateBtn").addEventListener("click",()=>{
  if(navigator.geolocation){
    navigator.geolocation.getCurrentPosition(pos=>{
      const {latitude,longitude}=pos.coords;
      getWeatherByCoords(latitude,longitude);
    });
  } else alert("Geolocation not supported by your browser.");
});

// Fetch Weather
async function getWeatherByCity(city){
  const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`);
  const data = await res.json();
  if(data.cod===200){ displayWeather(data); getForecast(data.coord.lat,data.coord.lon);}
  else alert("City not found!");
}

async function getWeatherByCoords(lat,lon){
  const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`);
  const data = await res.json();
  displayWeather(data);
  getForecast(lat,lon);
}

async function getForecast(lat,lon){
  const res = await fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`);
  const data = await res.json();
  displayForecast(data);
}

// Display Weather
function displayWeather(data){
  cityEl.textContent = `${data.name}, ${data.sys.country}`;
  tempEl.textContent = `${Math.round(data.main.temp)} °C`;
  descEl.textContent = data.weather[0].description;
  humidityEl.textContent = `Humidity: ${data.main.humidity}%`;
  windEl.textContent = `Wind: ${data.wind.speed} km/h`;
  createWeatherAnimation(data.weather[0].main.toLowerCase());
}

// Forecast
function displayForecast(data){
  forecastEl.innerHTML="";
  const dailyData=data.list.filter(item=>item.dt_txt.includes("12:00:00"));
  dailyData.forEach(day=>{
    const date=new Date(day.dt_txt).toLocaleDateString("en-IN",{ weekday:"short"});
    const temp=Math.round(day.main.temp);
    const icon=day.weather[0].icon;
    const forecastItem=document.createElement("div");
    forecastItem.classList.add("forecast-day","bg-black/50","rounded-xl","p-4","w-24","text-center");
    forecastItem.innerHTML=`
      <h4>${date}</h4>
      <p>${temp} °C</p>
    `;
    forecastEl.appendChild(forecastItem);
  });
}

// Weather Animations + Animated Gradient Backgrounds
function createWeatherAnimation(condition){
  weatherEffect.innerHTML="";
  const existingLightning=document.querySelector(".lightning");
  if(existingLightning) existingLightning.remove();
  document.body.classList.remove("bg-day","bg-night","bg-sunset");
  const hour=new Date().getHours();

  if(condition.includes("rain")){
    for(let i=0;i<100;i++){
      const drop=document.createElement("div");
      drop.classList.add("rain-drop");
      drop.style.left=Math.random()*100+"vw";
      drop.style.animationDuration=0.5+Math.random()*0.5+"s";
      weatherEffect.appendChild(drop);
    }
    document.body.classList.add(hour>=6&&hour<18?"bg-day":"bg-night");
    if(condition.includes("thunder")){
      const lightning=document.createElement("div");
      lightning.classList.add("lightning");
      document.body.appendChild(lightning);
    }
  } else if(condition.includes("cloud")){
    for(let i=0;i<5;i++){
      const cloud=document.createElement("div");
      cloud.classList.add("cloud");
      cloud.style.top=Math.random()*30+"vh";
      cloud.style.width=150+Math.random()*150+"px";
      cloud.style.height=50+Math.random()*50+"px";
      cloud.style.animationDuration=30+Math.random()*20+"s";
      cloud.style.animationDelay=Math.random()*10+"s";
      weatherEffect.appendChild(cloud);
    }
    document.body.classList.add(hour>=6&&hour<18?"bg-day":"bg-night");
  } else if(condition.includes("snow")||condition.includes("sleet")){
    for(let i=0;i<100;i++){
      const flake=document.createElement("div");
      flake.classList.add("snowflake");
      flake.style.left=Math.random()*100+"vw";
      flake.style.animationDuration=5+Math.random()*5+"s";
      flake.style.width=4+Math.random()*4+"px";
      flake.style.height=4+Math.random()*4+"px";
      weatherEffect.appendChild(flake);
    }
    document.body.classList.add("bg-day");
  } else {
    if(hour>=6&&hour<18) document.body.classList.add("bg-day");
    else if(hour>=18&&hour<20) document.body.classList.add("bg-sunset");
    else document.body.classList.add("bg-night");
  }
}
