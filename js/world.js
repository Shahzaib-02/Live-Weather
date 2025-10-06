

function updateDate() {
  const dateElement = document.querySelector(".date");

  if (!dateElement) return;

  const now = new Date();

  const options = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  };

  const formattedDate = now.toLocaleDateString("en-US", options);
  dateElement.textContent = formattedDate;
}

window.addEventListener("load", () => {
  updateDate();
  displayDynamicWorldWeather();
});



const apiKey = "1e3e8f230b6064d27976e41163a82b77";

async function fetchCountries(limit = 8) {
  try {
   const res = await fetch("https://restcountries.com/v3.1/all?fields=name,cca2");
    if (!res.ok) throw new Error("Failed to fetch from API");

    const data = await res.json();
    if (!Array.isArray(data)) throw new Error("Invalid response");
    const shuffled = [...data].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, limit);
  } catch (error) {
    console.warn("Using local fallback countries:", error);

    const fallbackCountries = [
      { name: { common: "Pakistan" }, cca2: "PK" },
      { name: { common: "India" }, cca2: "IN" },
      { name: { common: "United States" }, cca2: "US" },
      { name: { common: "Japan" }, cca2: "JP" },
      { name: { common: "Canada" }, cca2: "CA" },
      { name: { common: "Brazil" }, cca2: "BR" },
      { name: { common: "Germany" }, cca2: "DE" },
      { name: { common: "Australia" }, cca2: "AU" },
    ];
    return fallbackCountries;
  }
}


async function fetchCitiesForCountry(country, limit = 1) {
    try {
        const countryName = country.name?.common;
        if (!countryName) return [];

        const url = `https://api.openweathermap.org/geo/1.0/direct?q=${countryName}&limit=${limit}&appid=${apiKey}`;
        const res = await fetch(url);

        if (!res.ok) return [];

        const data = await res.json();
        if (!Array.isArray(data)) return [];

        return data.map(city => ({
        
            country:countryName,
            lat: city.lat,
            lon: city.lon
        }));
    } catch (error) {
        console.error("Error fetching cities:", error);
        return [];
    }
}

async function fetchWeatherData(city) {
    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${city.lat}&lon=${city.lon}&appid=${apiKey}&units=metric`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.cod === 200) {
            return {
                country: city.country,
                temp: Math.floor(data.main.temp),
                description: data.weather[0].description,
                icon: data.weather[0].icon,
            };
        }

        return null;
    } catch (error) {
        console.error(`Error fetching weather for ${city.name}:`, error);
        return null;
    }
}

function getWeatherIcon(iconCode) {
    if (iconCode.includes("01")) return "img/sun.png";
    if (iconCode.includes("02") || iconCode.includes("03") || iconCode.includes("04")) return "img/cloud.png";
    if (iconCode.includes("09") || iconCode.includes("10")) return "img/rain.png";
    if (iconCode.includes("11")) return "img/thunderstorm.png";
    if (iconCode.includes("13")) return "img/snow.png";
    if (iconCode.includes("50")) return "img/mist.png";
    return "img/sun.png";
}

function createWeatherCard(weatherData) {
    return `
        <div class="weather-box">
            <div class="name">
                <div class="country-name">${weatherData.country}</div>
                <div class="weather-temp">${weatherData.temp}°</div>
                <div class="weather-desc">${weatherData.description}</div>
            </div>
            <div class="weather-icon">
                <img src="${getWeatherIcon(weatherData.icon)}" alt="${weatherData.description}" />
            </div>
        </div>
    `;
}

async function displayDynamicWorldWeather() {
    const cityBox = document.querySelector(".city-box");
    cityBox.innerHTML = `
        <div class="loading-message">
            <i class="fa-solid fa-spinner fa-spin"></i> Loading world weather...
        </div>
    `;

    try {
        const countries = await fetchCountries(8);
        if (!countries.length) {
            cityBox.innerHTML = "<div class='error-message'>Failed to load countries.</div>";
            return;
        }

        const cityPromises = countries.map(c => fetchCitiesForCountry(c, 1));
        const cityResults = await Promise.all(cityPromises);
        const allCities = cityResults.flat().filter(c => c.lat && c.lon);

        const weatherPromises = allCities.map(city => fetchWeatherData(city));
        const weatherResults = await Promise.all(weatherPromises);

        const validData = weatherResults.filter(data => data !== null);
        cityBox.innerHTML = "";

        validData.forEach(weatherData => {
            cityBox.innerHTML += createWeatherCard(weatherData);
        });

        const refreshButton = document.createElement("div");
        refreshButton.className = "refresh-button";
        refreshButton.innerHTML = '<i class="fa-solid fa-refresh"></i> Get Random World Weather';
        refreshButton.onclick = displayDynamicWorldWeather;
        cityBox.appendChild(refreshButton);

    } catch (error) {
        console.error("Error loading world weather:", error);
        cityBox.innerHTML = "<div class='error-message'>Failed to load weather. Please try again.</div>";
    }
}

// ✅ Initialize app
document.addEventListener("DOMContentLoaded", displayDynamicWorldWeather);
