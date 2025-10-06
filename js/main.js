let apikey = "1e3e8f230b6064d27976e41163a82b77";

navigator.geolocation.getCurrentPosition(async function (position) {
  try {
    var lat = position.coords.latitude;
    var lon = position.coords.longitude;

    // 5 day / 3 hour forecast API
    let url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apikey}&units=metric`;

    let response = await fetch(url);
    let data = await response.json();
    

    // DOM elements
    let cityMain = document.getElementById("city-name");
    let cityTemp = document.getElementById("metric");
    let weatherMain = document.querySelectorAll("#weather-main");
    let mainHumidity = document.getElementById("humidity");
    let mainFeel = document.getElementById("feels-like");
    let weatherImg = document.querySelector(".weather-icon");
    let weatherImgs = document.querySelector(".weather-icons");
    let tempMinWeather = document.getElementById("temp-min-today");
    let tempMaxWeather = document.getElementById("temp-max-today");
    let forecastBox = document.getElementById("future-forecast-box");

    cityMain.innerHTML = data.city.name;
    cityTemp.innerHTML = Math.floor(data.list[0].main.temp) + "°";
    weatherMain[0].innerHTML = data.list[0].weather[0].description;
    weatherMain[1].innerHTML = data.list[0].weather[0].description;
    mainHumidity.innerHTML = data.list[0].main.humidity + "%";
    mainFeel.innerHTML = Math.floor(data.list[0].main.feels_like) + "°";
    tempMinWeather.innerHTML = Math.floor(data.list[0].main.temp_min) + "°";
    tempMaxWeather.innerHTML = Math.floor(data.list[0].main.temp_max) + "°";

    function getWeatherIcon(iconCode) {
      if (iconCode.includes("01")) return "img/sun.png";
      if (iconCode.includes("02") || iconCode.includes("03") || iconCode.includes("04")) return "img/cloud.png";
      if (iconCode.includes("09") || iconCode.includes("10")) return "img/rain.png";
      if (iconCode.includes("11")) return "img/thunderstorm.png";
      if (iconCode.includes("13")) return "img/snow.png";
      if (iconCode.includes("50")) return "img/mist.png";
      return "img/sun.png";
    }

    weatherImg.src = getWeatherIcon(data.list[0].weather[0].icon);
    weatherImgs.src = getWeatherIcon(data.list[0].weather[0].icon);

    let groupedDays = {};
    data.list.forEach(item => {
      let date = item.dt_txt.split(" ")[0];
      if (!groupedDays[date]) groupedDays[date] = [];
      groupedDays[date].push(item);
    });

    let today = new Date();
    let localToday = today.toISOString().split("T")[0];

    let forecastDays = Object.keys(groupedDays)
      .filter(d => d !== localToday) // skip today
      .slice(0,6); // next 6 days

    forecastBox.innerHTML = "";

    forecastDays.forEach(dateStr => {
      let dayData = groupedDays[dateStr];

      let minTemp = Math.min(...dayData.map(d => d.main.temp_min));
      let maxTemp = Math.max(...dayData.map(d => d.main.temp_max));

      let middleItem = dayData[Math.floor(dayData.length / 2)];

      let date = new Date(dateStr);
      let options = { weekday: "short" };
      let dayName = date.toLocaleDateString("en-US", options);

      let forecastItem = `
        <div class="weather-forecast-box">
          <div class="day-weather">${dayName}</div>
          <div class="weather-icon-forecast">
            <img src="${getWeatherIcon(middleItem.weather[0].icon)}" alt="weather" />
          </div>
          <div class="temp-weather">${Math.floor(minTemp)}° / ${Math.floor(maxTemp)}°</div>
          <div class="weather-main-forecast">${middleItem.weather[0].description}</div>
        </div>
      `;

      forecastBox.innerHTML += forecastItem;
    });

  } catch (error) {
    console.log("here is your error :", error);
  }
});
