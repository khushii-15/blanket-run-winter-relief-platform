
import { useEffect, useState } from "react";
import {
  CloudSun, Sun, Cloud, CloudRain, CloudSnow,
  Wind, Droplets, Thermometer, Search,
  RefreshCw, MapPin, AlertTriangle,
  ShieldCheck, Snowflake, Clock
} from "lucide-react";
import "./WeatherAlerts.css";

const weatherInfo = {
  0: ["Clear Sky", Sun],
  1: ["Mainly Clear", Sun],
  2: ["Partly Cloudy", CloudSun],
  3: ["Overcast", Cloud],
  45: ["Foggy", Cloud],
  48: ["Rime Fog", Cloud],
  51: ["Light Drizzle", CloudRain],
  53: ["Drizzle", CloudRain],
  55: ["Heavy Drizzle", CloudRain],
  61: ["Light Rain", CloudRain],
  63: ["Moderate Rain", CloudRain],
  65: ["Heavy Rain", CloudRain],
  71: ["Light Snow", CloudSnow],
  73: ["Snowfall", CloudSnow],
  75: ["Heavy Snowfall", CloudSnow],
  80: ["Rain Showers", CloudRain],
  81: ["Rain Showers", CloudRain],
  82: ["Heavy Rain Showers", CloudRain],
  95: ["Thunderstorm", CloudRain],
  96: ["Thunderstorm", CloudRain],
  99: ["Severe Thunderstorm", CloudRain]
};

function getWeather(code) {
  return weatherInfo[code] || ["Unknown", CloudSun];
}

function getDay(date) {
  return new Date(date + "T12:00:00").toLocaleDateString(
    "en-US",
    { weekday: "short" }
  );
}

function getAlerts(temp, wind, code) {
  const alerts = [];

  if (temp <= 8) {
    alerts.push({
      type: "critical",
      title: "Severe Cold Alert",
      text: "Very low temperatures detected. Prioritize blankets and warm clothing for vulnerable people."
    });
  } else if (temp <= 15) {
    alerts.push({
      type: "warning",
      title: "Cold Weather Advisory",
      text: "Cold conditions detected. Ensure shelters have sufficient blankets and warm supplies."
    });
  }

  if (wind >= 35) {
    alerts.push({
      type: "warning",
      title: "High Wind Advisory",
      text: "Strong winds may affect outdoor relief and delivery activities."
    });
  }

  if ([65, 75, 82, 95, 96, 99].includes(code)) {
    alerts.push({
      type: "warning",
      title: "Severe Weather Advisory",
      text: "Adverse weather conditions detected. Review shelter safety and delivery plans."
    });
  }

  if (alerts.length === 0) {
    alerts.push({
      type: "safe",
      title: "Weather Conditions Stable",
      text: "No major weather risk detected by the project's basic alert rules. Continue monitoring conditions."
    });
  }

  return alerts;
}

export default function WeatherAlerts() {
  const [city, setCity] = useState("Lucknow");
  const [search, setSearch] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchWeather = async (cityName = city) => {
    if (!cityName.trim()) return;

    setLoading(true);
    setError("");

    try {
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`
      );

      if (!geoResponse.ok) throw new Error("Location service unavailable.");

      const geoData = await geoResponse.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error("City not found. Please try another city.");
      }

      const location = geoData.results[0];

      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=3`
      );

      if (!weatherResponse.ok) throw new Error("Weather service unavailable.");

      const data = await weatherResponse.json();

      setWeather({
        ...data.current,
        name: location.name,
        country: location.country,
        timezone: data.timezone
      });

      setForecast(
        data.daily.time.map((date, index) => ({
          date,
          code: data.daily.weather_code[index],
          max: data.daily.temperature_2m_max[index],
          min: data.daily.temperature_2m_min[index],
          rain: data.daily.precipitation_probability_max[index]
        }))
      );

      setCity(location.name);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message || "Unable to load weather information.");
      setWeather(null);
      setForecast([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather("Lucknow");
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      fetchWeather(search.trim());
      setSearch("");
    }
  };

  const currentCondition = weather
    ? getWeather(weather.weather_code)
    : ["Loading", CloudSun];

  const WeatherIcon = currentCondition[1];

  const alerts = weather
    ? getAlerts(
        weather.temperature_2m,
        weather.wind_speed_10m,
        weather.weather_code
      )
    : [];

  return (
    <div className="weather-page">

      <div className="weather-heading">
        <div>
          <span className="weather-eyebrow">
            <CloudSun size={15} /> WINTER RELIEF MONITORING
          </span>
          <h1>Weather Alerts</h1>
          <p>Monitor weather conditions and plan winter relief activities.</p>
        </div>

        <button
          className="weather-refresh"
          onClick={() => fetchWeather()}
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? "weather-spin" : ""} />
          Refresh
        </button>
      </div>

      <form className="weather-search" onSubmit={handleSearch}>
        <Search size={18} />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search city, e.g. Lucknow, Delhi, Kanpur..."
        />
        <button type="submit" disabled={loading || !search.trim()}>
          Search
        </button>
      </form>

      {error && (
        <div className="weather-error">
          <AlertTriangle size={19} />
          <span>{error}</span>
          <button onClick={() => fetchWeather()}>Retry</button>
        </div>
      )}

      {loading && !weather && (
        <div className="weather-loading">
          <RefreshCw className="weather-spin" size={24} />
          <p>Getting latest weather information...</p>
        </div>
      )}

      {weather && (
        <>
          <section className="weather-main-card">
            <div className="weather-main-top">
              <div>
                <span className="weather-label">CURRENT WEATHER</span>
                <h2>
                  <MapPin size={18} />
                  {weather.name}, {weather.country}
                </h2>
                <p>Live weather information</p>
              </div>

              <div className="weather-condition">
                <WeatherIcon size={45} />
                <span>{currentCondition[0]}</span>
              </div>
            </div>

            <div className="weather-temperature">
              <strong>{Math.round(weather.temperature_2m)}°</strong>
              <div>
                <span>Feels like {Math.round(weather.apparent_temperature)}°C</span>
                <p>Temperature in °C</p>
              </div>
            </div>

            <div className="weather-metrics">
              <div>
                <Droplets size={19} />
                <span>Humidity</span>
                <strong>{weather.relative_humidity_2m}%</strong>
              </div>

              <div>
                <Wind size={19} />
                <span>Wind Speed</span>
                <strong>{weather.wind_speed_10m} km/h</strong>
              </div>

              <div>
                <Thermometer size={19} />
                <span>Precipitation</span>
                <strong>{weather.precipitation} mm</strong>
              </div>
            </div>
          </section>

          <section className="weather-alert-section">
            <div className="weather-section-heading">
              <div>
                <h3><AlertTriangle size={19} /> Weather Alerts</h3>
                <p>Automated alerts based on current conditions</p>
              </div>
              <span className="weather-count">
                {alerts.length} {alerts.length === 1 ? "Alert" : "Alerts"}
              </span>
            </div>

            <div className="weather-alert-list">
              {alerts.map((alert, index) => (
                <article className={`weather-alert ${alert.type}`} key={index}>
                  <div className="weather-alert-icon">
                    {alert.type === "safe"
                      ? <ShieldCheck size={21} />
                      : <AlertTriangle size={21} />}
                  </div>
                  <div>
                    <strong>{alert.title}</strong>
                    <p>{alert.text}</p>
                  </div>
                  <span className="weather-alert-status">
                    {alert.type === "critical"
                      ? "High Priority"
                      : alert.type === "warning"
                      ? "Advisory"
                      : "Stable"}
                  </span>
                </article>
              ))}
            </div>
          </section>

          <section className="weather-forecast-section">
            <div className="weather-section-heading">
              <div>
                <h3><CloudSun size={19} /> 3-Day Forecast</h3>
                <p>Upcoming weather conditions</p>
              </div>
              <span className="weather-count">3 Days</span>
            </div>

            <div className="weather-forecast-grid">
              {forecast.map((day, index) => {
                const [label, Icon] = getWeather(day.code);

                return (
                  <article className="weather-day-card" key={day.date}>
                    <span>{index === 0 ? "Today" : getDay(day.date)}</span>
                    <Icon size={31} />
                    <strong>{label}</strong>
                    <div className="weather-day-temperatures">
                      <b>{Math.round(day.max)}°</b>
                      <span>{Math.round(day.min)}°</span>
                    </div>
                    <small>
                      <Droplets size={13} />
                      {day.rain ?? 0}% rain chance
                    </small>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="weather-safety-section">
            <div className="weather-safety-icon">
              <Snowflake size={23} />
            </div>
            <div>
              <h3>Winter Relief Recommendations</h3>
              <ul>
                <li>Prioritize blanket distribution during cold weather.</li>
                <li>Check shelter heating and warm clothing availability.</li>
                <li>Review delivery schedules during rain or strong winds.</li>
                <li>Give special attention to children and elderly people.</li>
              </ul>
            </div>
          </section>

          <div className="weather-updated">
            <Clock size={13} />
            Last updated: {lastUpdated?.toLocaleTimeString()}
            <span>·</span>
            Weather data provided by Open-Meteo
          </div>
        </>
      )}
    </div>
  );
}
