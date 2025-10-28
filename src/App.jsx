import React, { useState } from "react";
import "./App.css"; // Import the CSS file

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");

  const fetchWeather = async () => {
    setError("");
    setWeather(null);

    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${city}`
      );
      const geoData = await geoRes.json();
      if (!geoData.results || geoData.results.length === 0) {
        setError("City not found.");
        return;
      }

      const { latitude, longitude, name, country } = geoData.results[0];

      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
      );
      const weatherData = await weatherRes.json();

      setWeather({
        city: `${name}, ${country}`,
        temp: weatherData.current_weather.temperature,
        wind: weatherData.current_weather.windspeed,
        condition: weatherData.current_weather.weathercode,
        time: weatherData.current_weather.time,
      });
      setCity("");
    } catch (err) {
      setError("Failed to fetch weather data.");
    }
  };

  const getCondition = (code) => {
    const conditions = {
      0: "Clear sky ☀️",
      1: "Mainly clear 🌤️",
      2: "Partly cloudy ⛅",
      3: "Overcast ☁️",
      45: "Fog 🌫️",
      48: "Depositing rime fog 🌫️",
      51: "Light drizzle 🌦️",
      61: "Rain 🌧️",
      71: "Snow ❄️",
      95: "Thunderstorm ⛈️",
    };
    return conditions[code] || "Unknown";
  };

  return (
    <div className="app">
      <h1 className="title">🌤️ Weather Now</h1>

      <div className="search-box">
        <input
          type="text"
          placeholder="Enter city name"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <button onClick={fetchWeather}>Get Weather</button>
      </div>

      {error && <p className="error">{error}</p>}

      {weather && (
        <div className="weather-card">
          <h2>{weather.city}</h2>
          <p className="temp">{weather.temp}°C</p>
          <p>{getCondition(weather.condition)}</p>
          <p>💨 Wind: {weather.wind} km/h</p>
          <p className="time">
            Last updated: {new Date(weather.time).toLocaleString()}
          </p>
        </div>
      )}
    </div>
  );
}
