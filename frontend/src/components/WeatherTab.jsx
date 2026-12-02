//destination weather

import { useEffect, useState } from 'react';

function getWeatherInfo(code) {
  const weatherConditions = {
    0: { description: 'Clear sky', icon: '☀️' },
    1: { description: 'Mainly clear', icon: '🌤️' },
    2: { description: 'Partly cloudy', icon: '⛅' },
    3: { description: 'Overcast', icon: '☁️' },
    45: { description: 'Foggy', icon: '🌫️' },
    48: { description: 'Depositing rime fog', icon: '🌫️' },
    51: { description: 'Light drizzle', icon: '🌦️' },
    53: { description: 'Moderate drizzle', icon: '🌦️' },
    55: { description: 'Dense drizzle', icon: '🌧️' },
    56: { description: 'Light freezing drizzle', icon: '🌧️' },
    57: { description: 'Dense freezing drizzle', icon: '🌧️' },
    61: { description: 'Slight rain', icon: '🌧️' },
    63: { description: 'Moderate rain', icon: '🌧️' },
    65: { description: 'Heavy rain', icon: '🌧️' },
    66: { description: 'Light freezing rain', icon: '🌧️' },
    67: { description: 'Heavy freezing rain', icon: '🌧️' },
    71: { description: 'Slight snowfall', icon: '🌨️' },
    73: { description: 'Moderate snowfall', icon: '🌨️' },
    75: { description: 'Heavy snowfall', icon: '❄️' },
    77: { description: 'Snow grains', icon: '❄️' },
    80: { description: 'Slight rain showers', icon: '🌦️' },
    81: { description: 'Moderate rain showers', icon: '🌧️' },
    82: { description: 'Violent rain showers', icon: '⛈️' },
    85: { description: 'Slight snow showers', icon: '🌨️' },
    86: { description: 'Heavy snow showers', icon: '❄️' },
    95: { description: 'Thunderstorm', icon: '⛈️' },
    96: { description: 'Thunderstorm with hail', icon: '⛈️' },
    99: { description: 'Thunderstorm with heavy hail', icon: '⛈️' },
  };

  return weatherConditions[code] || {
    description: 'Weather information unavailable',
    icon: '🌡️',
  };
}

function formatDate(dateString) {
  return new Date(`${dateString}T12:00:00`).toLocaleDateString(
    'en-US',
    {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    }
  );
}

function getLocalDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function TripWeatherCard({ day }) {
  const weather = getWeatherInfo(day.weatherCode);

  return (
    <div className="weather-day-card">
      <div className="weather-day-header">
        <div>
          <h3>{formatDate(day.date)}</h3>
          <p>{weather.description}</p>
        </div>

        <span className="weather-day-icon">
          {weather.icon}
        </span>
      </div>

      <div className="weather-temperature">
        <span>🌡️</span>
        <strong>
          {Math.round(day.maxTemp)}°F
        </strong>
        <span className="weather-low">
          / {Math.round(day.minTemp)}°F
        </span>
      </div>

      <div className="weather-extra-info">
        <p>
          <span>🌧️ Rain chance</span>
          <strong>
            {day.rainChance != null
              ? `${Math.round(day.rainChance)}%`
              : 'N/A'}
          </strong>
        </p>

        <p>
          <span>💧 Precipitation</span>
          <strong>
            {day.precipitation != null
              ? `${day.precipitation.toFixed(2)} in`
              : 'N/A'}
          </strong>
        </p>

        <p>
          <span>💨 Max wind</span>
          <strong>
            {day.windSpeed != null
              ? `${Math.round(day.windSpeed)} mph`
              : 'N/A'}
          </strong>
        </p>
      </div>
    </div>
  );
}

function WeatherTab({ trip }) {
  const [weatherDays, setWeatherDays] = useState([]);
  const [locationName, setLocationName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchWeather() {
      setLoading(true);
      setError('');
      setWeatherDays([]);
      setLocationName('');

      try {
        if (!trip.destination || !trip.start_date || !trip.end_date) {
          throw new Error('Trip destination or travel dates are missing.');
        }

        const startDate = new Date(`${trip.start_date}T00:00:00`);
        const endDate = new Date(`${trip.end_date}T00:00:00`);

        if (
          Number.isNaN(startDate.getTime()) ||
          Number.isNaN(endDate.getTime()) ||
          endDate < startDate
        ) {
          throw new Error('Please check your trip dates.');
        }

        // Check the available forecast window.
        const today = new Date();
        const todayString = getLocalDateString(today);

        const lastForecastDate = new Date(today);
        lastForecastDate.setDate(lastForecastDate.getDate() + 15);

        const lastForecastDateString =
          getLocalDateString(lastForecastDate);

        if (trip.start_date < todayString) {
          throw new Error(
            'Your trip has already started or ended. Historical weather will be added separately.'
          );
        }

        if (trip.end_date > lastForecastDateString) {
          throw new Error(
            `The complete forecast for your trip is not available yet. Weather forecasts for all your trip days should become available closer to ${formatDate(trip.start_date)}.`
          );
        }

        // Step 1: Find the destination coordinates.
        const geocodingUrl =
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
            trip.destination
          )}&count=1&language=en&format=json`;

        const locationResponse = await fetch(geocodingUrl, {
          signal: controller.signal,
        });

        if (!locationResponse.ok) {
          throw new Error('Unable to find your destination.');
        }

        const locationData = await locationResponse.json();

        if (!locationData.results || locationData.results.length === 0) {
          throw new Error(
            'We could not find this destination. Please check the destination name in your trip.'
          );
        }

        const location = locationData.results[0];

        setLocationName(
          [location.name, location.admin1, location.country]
            .filter(Boolean)
            .join(', ')
        );

        // Step 2: Request weather for the exact trip dates.
        const weatherParams = new URLSearchParams({
          latitude: location.latitude,
          longitude: location.longitude,
          daily: [
            'weather_code',
            'temperature_2m_max',
            'temperature_2m_min',
            'precipitation_probability_max',
            'precipitation_sum',
            'wind_speed_10m_max',
          ].join(','),
          start_date: trip.start_date,
          end_date: trip.end_date,
          temperature_unit: 'fahrenheit',
          wind_speed_unit: 'mph',
          precipitation_unit: 'inch',
          timezone: 'auto',
        });

        const weatherResponse = await fetch(
          `https://api.open-meteo.com/v1/forecast?${weatherParams}`,
          { signal: controller.signal }
        );

        if (!weatherResponse.ok) {
          throw new Error('Unable to fetch the weather forecast.');
        }

        const weatherData = await weatherResponse.json();

        if (!weatherData.daily) {
          throw new Error('Weather data is currently unavailable.');
        }

        const daily = weatherData.daily;

        const days = daily.time.map((date, index) => ({
          date,
          weatherCode: daily.weather_code[index],
          maxTemp: daily.temperature_2m_max[index],
          minTemp: daily.temperature_2m_min[index],
          rainChance: daily.precipitation_probability_max[index],
          precipitation: daily.precipitation_sum[index],
          windSpeed: daily.wind_speed_10m_max[index],
        }));

        // Make sure the API returned every trip day.
        if (
          days.length !==
          Math.round(
            (endDate - startDate) / (1000 * 60 * 60 * 24)
          ) + 1
        ) {
          throw new Error(
            'The complete forecast for your trip dates is not available yet.'
          );
        }

        setWeatherDays(days);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Something went wrong while loading weather.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchWeather();

    return () => controller.abort();
  }, [trip.destination, trip.start_date, trip.end_date]);

  return (
    <div className="weather-tab">
      <div className="weather-heading">
        <p className="eyebrow">TRIP WEATHER</p>
        <h2>☀️ Weather Forecast</h2>
        <p>
          Daily weather for your trip to {trip.destination}.
        </p>

        {locationName && (
          <p className="weather-location">
            📍 {locationName}
          </p>
        )}
      </div>

      {loading && (
        <div className="weather-message">
          <p>🌤️ Loading your trip weather forecast...</p>
        </div>
      )}

      {!loading && error && (
        <div className="weather-message weather-error">
          <h3>Weather forecast unavailable</h3>
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && weatherDays.length > 0 && (
        <>
          <div className="weather-forecast-grid">
            {weatherDays.map((day) => (
              <TripWeatherCard
                key={day.date}
                day={day}
              />
            ))}
          </div>

          <p className="weather-source">
            Weather data provided by Open-Meteo.
          </p>
        </>
      )}
    </div>
  );
}

export default WeatherTab;
