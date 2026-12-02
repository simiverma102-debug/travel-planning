
import { useEffect, useState } from 'react';

function getWeatherIcon(code) {
  if (code === 0) return '☀️';
  if (code <= 2) return '🌤️';
  if (code === 3) return '☁️';
  if (code <= 48) return '🌫️';
  if (code <= 67) return '🌧️';
  if (code <= 77) return '❄️';
  if (code <= 82) return '🌦️';
  if (code <= 86) return '🌨️';
  return '⛈️';
}

function TripOverview({ trip, onNavigate }) {
  const [weatherDays, setWeatherDays] = useState([]);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadOverviewWeather() {
      setWeatherLoading(true);
      setWeatherError('');
      setWeatherDays([]);

      try {
        const today = new Date();
        const todayString = [
          today.getFullYear(),
          String(today.getMonth() + 1).padStart(2, '0'),
          String(today.getDate()).padStart(2, '0'),
        ].join('-');

        const lastForecastDate = new Date(today);
        lastForecastDate.setDate(today.getDate() + 15);

        const lastForecastString = [
          lastForecastDate.getFullYear(),
          String(lastForecastDate.getMonth() + 1).padStart(2, '0'),
          String(lastForecastDate.getDate()).padStart(2, '0'),
        ].join('-');

        if (
          !trip.start_date ||
          !trip.end_date ||
          trip.start_date < todayString ||
          trip.end_date > lastForecastString
        ) {
          throw new Error('Forecast not available yet.');
        }

        // Find destination coordinates.
        const locationResponse = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trip.destination)}&count=1&language=en&format=json`,
          { signal: controller.signal }
        );

        if (!locationResponse.ok) {
          throw new Error('Unable to find destination.');
        }

        const locationData = await locationResponse.json();

        if (!locationData.results?.length) {
          throw new Error('Destination not found.');
        }

        const location = locationData.results[0];

        // Fetch weather for exact trip dates.
        const params = new URLSearchParams({
          latitude: location.latitude,
          longitude: location.longitude,
          daily: 'weather_code,temperature_2m_max,temperature_2m_min',
          start_date: trip.start_date,
          end_date: trip.end_date,
          temperature_unit: 'fahrenheit',
          timezone: 'auto',
        });

        const weatherResponse = await fetch(
          `https://api.open-meteo.com/v1/forecast?${params}`,
          { signal: controller.signal }
        );

        if (!weatherResponse.ok) {
          throw new Error('Unable to load forecast.');
        }

        const weatherData = await weatherResponse.json();

        if (!weatherData.daily) {
          throw new Error('Weather data unavailable.');
        }

        const daily = weatherData.daily;

        const days = daily.time.map((date, index) => ({
          date,
          icon: getWeatherIcon(daily.weather_code[index]),
          high: Math.round(daily.temperature_2m_max[index]),
          low: Math.round(daily.temperature_2m_min[index]),
        }));

        const start = new Date(`${trip.start_date}T00:00:00`);
        const end = new Date(`${trip.end_date}T00:00:00`);

        const expectedDays =
          Math.round((end - start) / 86400000) + 1;

        if (days.length !== expectedDays) {
          throw new Error('Complete forecast unavailable.');
        }

        setWeatherDays(days);
      } catch (error) {
        if (error.name !== 'AbortError') {
          setWeatherError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setWeatherLoading(false);
        }
      }
    }

    loadOverviewWeather();

    return () => controller.abort();
  }, [trip.destination, trip.start_date, trip.end_date]);

  const budget = Number(trip.budget || 0);

  const formatBudget = (amount) =>
    `${trip.currency} ${amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const formatDay = (date) =>
    new Date(`${date}T12:00:00`).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });

  const overviewSections = [
    {
      id: 'budget',
      icon: '💰',
      title: 'Budget',
      description: `Planned budget: ${formatBudget(budget)}`,
      status: 'View your expenses and remaining balance.',
    },
    {
      id: 'itinerary',
      icon: '📅',
      title: 'Itinerary',
      description: `Explore activities in ${trip.destination}`,
      status: 'View your daily travel plans.',
    },
    {
      id: 'flights',
      icon: '✈️',
      title: 'Flights',
      description: 'Find and compare flights for your trip.',
      status: 'View flight information.',
    },
    {
      id: 'hotels',
      icon: '🏨',
      title: 'Hotels',
      description: 'Find accommodation for your stay.',
      status: 'View hotel information.',
    },
    {
      id: 'cars',
      icon: '🚗',
      title: 'Rental Cars',
      description: 'Explore rental car options.',
      status: 'View rental car information.',
    },
  ];

  return (

      <div className="overview-section-grid">

        {/* Weather preview */}
        <button
          type="button"
          className="overview-preview-card weather-overview-card"
          onClick={() => onNavigate('weather')}
        >
          <span className="feature-icon">☀️</span>
          <h3>Weather</h3>

          {weatherLoading && (
            <p>Loading trip forecast...</p>
          )}

          {!weatherLoading && weatherDays.length > 0 && (
            <div className="overview-weather-days">
              {weatherDays.map((day, index) => (
                <div className="overview-weather-day" key={day.date}>
                  <strong>Day {index + 1}</strong>
                  <span>{formatDay(day.date)}</span>
                  <span className="overview-weather-icon">
                    {day.icon}
                  </span>
                  <strong>{day.high}°</strong>
                  <span>{day.low}° low</span>
                </div>
              ))}
            </div>
          )}

          {!weatherLoading && weatherDays.length === 0 && (
            <p className="overview-preview-description">
              {weatherError || 'Forecast not available yet.'}
            </p>
          )}

          <span className="overview-preview-link">
            View full forecast →
          </span>
        </button>

        {/* Other trip sections */}
        {overviewSections.map((section) => (
          <button
            type="button"
            key={section.id}
            className="overview-preview-card"
            onClick={() => onNavigate(section.id)}
          >
            <span className="feature-icon">
              {section.icon}
            </span>

            <h3>{section.title}</h3>

            <p className="overview-preview-description">
              {section.description}
            </p>

            <p className="overview-preview-status">
              {section.status}
            </p>

            <span className="overview-preview-link">
              View details →
            </span>
          </button>
        ))}
      </div>
  );
}

export default TripOverview;
