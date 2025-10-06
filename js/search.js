const apiKey = "1e3e8f230b6064d27976e41163a82b77";

const input = document.querySelector(".searchinput");
const messageBox = document.querySelector(".message");
const errorBox = document.querySelector(".error-message");
const returnBox = document.querySelector(".return");

const cityName = document.querySelector(".city-name");
const weatherTemp = document.querySelector(".weather-temp");
const weatherImg = document.querySelector(".weather-img");
const windEl = document.querySelector(".wind");
const pressureEl = document.querySelector(".pressure");
const humidityEl = document.querySelector(".humidity");
const sunriseEl = document.querySelector(".sunrise");
const sunsetEl = document.querySelector(".sunset");

const suggestionBox = document.createElement("ul");
document.querySelector(".search").appendChild(suggestionBox);

function getWeatherIcon(iconCode) {
  if (iconCode.includes("01")) return "img/sun.png";
  if (iconCode.includes("02") || iconCode.includes("03") || iconCode.includes("04")) return "img/cloud.png";
  if (iconCode.includes("09") || iconCode.includes("10")) return "img/rain.png";
  if (iconCode.includes("11")) return "img/thunderstorm.png";
  if (iconCode.includes("13")) return "img/snow.png";
  if (iconCode.includes("50")) return "img/mist.png";
  return "img/sun.png";
}

function convertTime(unix, timezone) {
  let date = new Date((unix + timezone) * 1000);
  return date.toUTCString().match(/(\d{2}:\d{2}:\d{2})/)[0];
}

async function getWeather(lat, lon, name) {
  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    const res = await fetch(url);
    const data = await res.json();

    if (data.cod !== 200) return showError();

    messageBox.style.display = "none";
    errorBox.style.display = "none";
    returnBox.style.display = "block";

    cityName.innerText = name || data.name;
    weatherTemp.innerText = Math.floor(data.main.temp) + "°";
    weatherImg.src = getWeatherIcon(data.weather[0].icon);
    windEl.innerText = data.wind.speed + " m/s";
    pressureEl.innerText = data.main.pressure + " mbar";
    humidityEl.innerText = data.main.humidity + "%";
    sunriseEl.innerText = convertTime(data.sys.sunrise, data.timezone);
    sunsetEl.innerText = convertTime(data.sys.sunset, data.timezone);

  } catch (err) {
    showError();
  }
}

function showError() {
  messageBox.style.display = "none";
  returnBox.style.display = "none";
  errorBox.style.display = "block";
}

input.addEventListener("input", async () => {
  let query = input.value.trim();
  suggestionBox.innerHTML = "";
  if (query.length < 2) return;

  try {
    const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${apiKey}`;
    const res = await fetch(geoUrl);
    const data = await res.json();

    data.forEach(loc => {
      const li = document.createElement("li");
      li.innerText = `${loc.name}, ${loc.country}`;
      li.style.cursor = "pointer";
      li.onclick = () => {
        input.value = li.innerText;
        suggestionBox.innerHTML = "";
        getWeather(loc.lat, loc.lon, `${loc.name}, ${loc.country}`);
      };
      suggestionBox.appendChild(li);
    });

  } catch (err) {
    console.log("Suggestion error:", err);
  }
});
