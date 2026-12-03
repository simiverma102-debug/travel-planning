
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
  const [budgetData, setBudgetData] = useState(null);
  const [budgetError, setBudgetError] = useState('');
  const [hoveredCategory, setHoveredCategory] = useState(null);
  const [itineraryActivities, setItineraryActivities] = useState([]);
  const [itineraryLoading, setItineraryLoading] = useState(true);
  const [itineraryError, setItineraryError] = useState('');
  const [selectedItineraryDay, setSelectedItineraryDay] = useState(1);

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

  useEffect(() => {
  const controller = new AbortController();

  async function loadBudgetOverview() {
    try {
      setBudgetError('');

      const response = await fetch(
        `http://127.0.0.1:5000/api/trips/${trip.id}/budget`,
        { signal: controller.signal }
      );

      if (!response.ok) {
        throw new Error('Unable to load budget information.');
      }

      const data = await response.json();
      setBudgetData(data);
    } catch (error) {
      if (error.name !== 'AbortError') {
        setBudgetError(error.message);
      }
    }
  }

  loadBudgetOverview();

  return () => controller.abort();
  }, [trip.id]);

    useEffect(() => {
  const controller = new AbortController();

  async function loadItinerary() {
    try {
      setItineraryLoading(true);
      setItineraryError('');

      const response = await fetch(
        `http://127.0.0.1:5000/api/trips/${trip.id}/itinerary`,
        { signal: controller.signal }
      );

      if (!response.ok) {
        throw new Error('Unable to load itinerary.');
      }

      const data = await response.json();
      setItineraryActivities(data.activities || []);
    } catch (error) {
      if (error.name !== 'AbortError') {
        setItineraryError(error.message);
      }
    } finally {
      if (!controller.signal.aborted) {
        setItineraryLoading(false);
      }
    }
  }

  loadItinerary();

  return () => controller.abort();
  }, [trip.id]);

  const formatDay = (date) =>
    new Date(`${date}T12:00:00`).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });

    const totalTripDays =
      Math.round(
        (new Date(`${trip.end_date}T00:00:00Z`) -
          new Date(`${trip.start_date}T00:00:00Z`)) / 86400000
      ) + 1;

    const itineraryTimeSlots = [
      'Morning',
      'Lunch',
      'Afternoon',
      'Evening',
      'Dinner',
    ];

    const selectedDayActivities = itineraryActivities.filter(
      (activity) => activity.day_number === selectedItineraryDay
    );

    const getActivitiesForSlot = (timeSlot) =>
      selectedDayActivities.filter(
        (activity) => activity.time_slot === timeSlot
      );

  const budgetCategories = budgetData?.categories || [];

  const chartColors = [
    '#4E8D68',
    '#82B6A0',
    '#E6B86A',
    '#A7A0C8',
    '#D98E83',
    '#78A6C8',
    '#B0A080',
    '#8D9B78',
  ];

  const chartTotal = budgetCategories.reduce(
    (sum, category) => sum + Number(category.spent || 0),
    0
  );

  const circumference = 2 * Math.PI * 45;


  const overviewSections = [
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
        
        {/* Budget preview */}
        <button
          type="button"
          className="overview-preview-card overview-budget-card"
          onClick={() => onNavigate('budget')}
        >
          <h3>💰 Budget</h3>

          {!budgetData && !budgetError && (
            <p className="overview-preview-description">
              Loading expense categories...
            </p>
          )}

          {budgetError && (
            <p className="overview-preview-description">
              {budgetError}
            </p>
          )}

          {budgetData && (
            <div className="overview-budget-content">

              {/* Budget summary */}
              <div className="overview-budget-summary">
                <div>
                  <span>Total Budget</span>
                  <strong>
                    {budgetData.budget.currency}{' '}
                    {Number(budgetData.budget.total_budget || 0).toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </strong>
                </div>

                <div>
                  <span>Remaining Budget</span>
                  <strong>
                    {budgetData.budget.currency}{' '}
                    {Number(budgetData.budget.remaining || 0).toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </strong>
                </div>
              </div>

              {/* Interactive Pie Chart */}
              <div className="overview-budget-chart">
                <svg viewBox="0 0 120 120">
                  <circle
                    cx="60"
                    cy="60"
                    r="45"
                    fill="none"
                    stroke="#E8EDE8"
                    strokeWidth="18"
                  />

                  {chartTotal > 0 &&
                    (() => {
                      let chartOffset = 0;

                      return budgetCategories.map((category, index) => {
                        const amount = Number(category.spent || 0);
                        const segmentLength =
                          (amount / chartTotal) * circumference;

                        const offset = chartOffset;
                        chartOffset += segmentLength;

                        if (amount <= 0) return null;

                        return (
                          <circle
                            key={category.id}
                            cx="60"
                            cy="60"
                            r="45"
                            fill="none"
                            stroke={chartColors[index % chartColors.length]}
                            strokeWidth="18"
                            strokeDasharray={`${segmentLength} ${circumference}`}
                            strokeDashoffset={-offset}
                            transform="rotate(-90 60 60)"
                            className="overview-budget-chart-segment"
                            onMouseEnter={() =>
                              setHoveredCategory({
                                name: category.name,
                                amount,
                                percentage: ((amount / chartTotal) * 100).toFixed(1),
                              })
                            }
                            onMouseLeave={() => setHoveredCategory(null)}
                          />
                        );
                      });
                    })()}

                  <text
                    x="60"
                    y="64"
                    textAnchor="middle"
                    className="overview-budget-chart-label"
                  >
                    {hoveredCategory
                      ? `${hoveredCategory.percentage}%`
                      : 'Expenses'}
                  </text>
                </svg>

                {/* Hover information */}
                {hoveredCategory && (
                  <div className="overview-budget-tooltip">
                    <strong>{hoveredCategory.name}</strong>

                    <span>
                      {budgetData.budget.currency}{' '}
                      {hoveredCategory.amount.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>

                    <small>
                      {hoveredCategory.percentage}% of expenses
                    </small>
                  </div>
                )}

                {chartTotal === 0 && (
                  <p className="overview-preview-description">
                    Add expenses to see your spending breakdown.
                  </p>
                )}
              </div>
            </div>
          )}

          <span className="overview-preview-link">
            View budget →
          </span>
        </button>

        {/* Itinerary preview */}
        <div className="overview-preview-card overview-itinerary-card">
          <div className="overview-itinerary-header">
            <div>
              <span className="feature-icon">📅</span>
              <h3>Itinerary</h3>
            </div>

            {totalTripDays > 0 && (
              <div className="overview-itinerary-day-buttons">
                {Array.from({ length: totalTripDays }, (_, index) => (
                  <button
                    type="button"
                    key={index + 1}
                    className={
                      selectedItineraryDay === index + 1
                        ? 'overview-itinerary-day-button active'
                        : 'overview-itinerary-day-button'
                    }
                    onClick={() => setSelectedItineraryDay(index + 1)}
                  >
                    Day {index + 1}
                  </button>
                ))}
              </div>
            )}
          </div>

          <p className="overview-preview-description">
            Your plans in {trip.destination}
          </p>

          {itineraryLoading && (
            <p className="overview-preview-description">
              Loading itinerary...
            </p>
          )}

          {!itineraryLoading && itineraryError && (
            <p className="overview-preview-description">
              {itineraryError}
            </p>
          )}

          {!itineraryLoading && !itineraryError && (
            <div className="overview-itinerary-activities">
              {itineraryTimeSlots.map((timeSlot) => {
                const slotActivities = getActivitiesForSlot(timeSlot);

                if (slotActivities.length === 0) return null;

                return (
                  <div
                    className="overview-itinerary-slot"
                    key={timeSlot}
                  >
                    <strong>{timeSlot}</strong>

                    <div className="overview-itinerary-slot-activities">
                      {slotActivities.map((activity) => (
                        <p key={activity.id}>
                          {activity.activity}
                        </p>
                      ))}
                    </div>
                  </div>
                );
              })}

              {selectedDayActivities.length === 0 && (
                <p className="overview-preview-description">
                  No activities planned for Day {selectedItineraryDay} yet.
                </p>
              )}
            </div>
          )}

          <button
            type="button"
            className="overview-preview-link"
            onClick={() => onNavigate('itinerary')}
          >
            View full itinerary →
          </button>
        </div>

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
