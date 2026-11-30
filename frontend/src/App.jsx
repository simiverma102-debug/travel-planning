import { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://127.0.0.1:5000';

const navigation = [
  { id: 'overview', label: 'Overview', icon: '🏠' },
  { id: 'trips', label: 'My Trips', icon: '🌍' },
  { id: 'itinerary', label: 'Itinerary', icon: '📅' },
  { id: 'budget', label: 'Budget', icon: '💰' },
  { id: 'packing', label: 'Packing List', icon: '🧳' },
  { id: 'weather', label: 'Weather', icon: '☀️' },
  { id: 'discover', label: 'Discover', icon: '🧭' },
];

const interestOptions = [
  'Adventure',
  'Food',
  'Nature',
  'Shopping',
  'Culture',
  'Relaxation',
  'Beaches',
  'History',
];

function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [apiStatus, setApiStatus] = useState('Checking...');
  const [trips, setTrips] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Trip form state
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [travelType, setTravelType] = useState('Solo');
  const [travelers, setTravelers] = useState(1);
  const [budget, setBudget] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [interests, setInterests] = useState([]);

  // Calculate number of days
  const days =
    startDate && endDate && endDate >= startDate
      ? Math.round(
          (new Date(`${endDate}T00:00:00`) -
            new Date(`${startDate}T00:00:00`)) /
            (1000 * 60 * 60 * 24)
        ) + 1
      : 0;

  // Check backend and load saved trips
  useEffect(() => {
    axios
      .get(`${API_URL}/api/health`)
      .then((response) => {
        setApiStatus(response.data.status);
      })
      .catch(() => {
        setApiStatus('offline');
      });

    axios
      .get(`${API_URL}/api/trips`)
      .then((response) => {
        setTrips(response.data.trips);
      })
      .catch((error) => {
        console.error('Unable to load trips:', error);
      });
  }, []);

  // Select or unselect interests
  const handleInterestChange = (interest) => {
    setInterests((previous) =>
      previous.includes(interest)
        ? previous.filter((item) => item !== interest)
        : [...previous, interest]
    );
  };

  // Save trip to Flask backend
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (days < 1) {
      setError('Please select valid travel dates.');
      return;
    }

    const tripData = {
      destination: destination.trim(),
      start_date: startDate,
      end_date: endDate,
      travel_type: travelType,
      travelers: Number(travelers),
      budget: Number(budget),
      currency,
      interests,
    };

    try {
      const response = await axios.post(
        `${API_URL}/api/trips`,
        tripData
      );

      setTrips((previous) => [
        response.data.trip,
        ...previous,
      ]);

      setSuccess('Your trip has been saved successfully!');

      // Clear the form
      setDestination('');
      setStartDate('');
      setEndDate('');
      setTravelType('Solo');
      setTravelers(1);
      setBudget('');
      setCurrency('USD');
      setInterests([]);

      setActiveTab('trips');
    } catch (error) {
      console.error('Unable to save trip:', error);

      setError(
        error.response?.data?.error ||
        'Unable to save your trip. Please try again.'
      );
    }
  };

  return (
    <div className="app-layout">

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">✈️</span>
          <span>TravelMate</span>
        </div>

        <p className="menu-heading">TRIP WORKSPACE</p>

        <nav className="navigation">
          {navigation.map((item) => (
            <button
              key={item.id}
              className={
                activeTab === item.id
                  ? 'nav-item active'
                  : 'nav-item'
              }
              onClick={() => setActiveTab(item.id)}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <p>Made for your next adventure 🌍</p>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">

        <header className="topbar">
          <span>My Travel Planner</span>
          <span className="backend-status">
            ● Backend: {apiStatus}
          </span>
        </header>

        <section className="page-content">

          {/* Overview */}
          {activeTab === 'overview' && (
            <>
              <div className="welcome-section">
                <div>
                  <p className="eyebrow">YOUR TRAVEL SPACE</p>
                  <h1>Plan your next adventure 🌍</h1>
                  <p>
                    Everything you need for a memorable trip,
                    all in one place.
                  </p>
                </div>

                <button
                  className="primary-button"
                  onClick={() => setActiveTab('create')}
                >
                  + Create New Trip
                </button>
              </div>

              <div className="trip-banner">
                <div>
                  <span className="trip-label">
                    YOUR NEXT ADVENTURE
                  </span>
                  <h2>Where will you go next?</h2>
                  <p>
                    Start planning your next trip with TravelMate.
                  </p>
                  <button
                    className="light-button"
                    onClick={() => setActiveTab('create')}
                  >
                    Start planning →
                  </button>
                </div>
                <span className="banner-emoji">✈️</span>
              </div>

              <h2 className="section-title">
                Your travel toolkit
              </h2>

              <div className="feature-grid">
                {[
                  ['itinerary', '📅', 'Itinerary', 'Organize your trip day by day.'],
                  ['budget', '💰', 'Budget Planner', 'Keep track of travel expenses.'],
                  ['packing', '🧳', 'Packing List', 'Never forget travel essentials.'],
                  ['weather', '☀️', 'Weather', 'Check destination weather.'],
                  ['discover', '🧭', 'Discover', 'Find activities based on interests.'],
                ].map(([id, icon, title, description]) => (
                  <button
                    className="feature-card"
                    key={id}
                    onClick={() => setActiveTab(id)}
                  >
                    <span className="feature-icon">{icon}</span>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </button>
                ))}
              </div>
            </>
          )}

          {/* Create Trip Form */}
          {activeTab === 'create' && (
            <div className="form-container">
              <div className="form-heading">
                <p className="eyebrow">START YOUR JOURNEY</p>
                <h1>Create a new trip ✈️</h1>
                <p>
                  Tell us about your travel plans.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="trip-form">

                <div className="form-group">
                  <label>Where would you like to go?</label>
                  <input
                    type="text"
                    placeholder="e.g. San Diego, California"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Start date</label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>End date</label>
                    <input
                      type="date"
                      min={startDate || undefined}
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="days-display">
                  📅 Trip duration: <strong>{days} days</strong>
                </div>

                <div className="form-group">
                  <label>Who are you travelling with?</label>
                  <select
                    value={travelType}
                    onChange={(e) => setTravelType(e.target.value)}
                  >
                    <option value="Solo">Solo</option>
                    <option value="Family">Family</option>
                    <option value="Couple">Couple</option>
                    <option value="Friends">Friends</option>
                  </select>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Number of travellers</label>
                    <input
                      type="number"
                      min="1"
                      value={travelers}
                      onChange={(e) => setTravelers(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Total travel budget</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="e.g. 2000"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Budget currency</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="INR">INR (₹)</option>
                    <option value="CAD">CAD ($)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>What are your interests?</label>
                  <p className="form-hint">
                    Select as many as you like.
                  </p>

                  <div className="interest-grid">
                    {interestOptions.map((interest) => (
                      <label
                        key={interest}
                        className={
                          interests.includes(interest)
                            ? 'interest-option selected'
                            : 'interest-option'
                        }
                      >
                        <input
                          type="checkbox"
                          checked={interests.includes(interest)}
                          onChange={() =>
                            handleInterestChange(interest)
                          }
                        />
                        {interest}
                      </label>
                    ))}
                  </div>
                </div>

                {error && (
                  <p className="error-message">{error}</p>
                )}

                {success && (
                  <p className="success-message">{success}</p>
                )}

                <div className="form-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setActiveTab('overview')}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="primary-button"
                  >
                    Save My Trip →
                  </button>
                </div>

              </form>
            </div>
          )}

          {/* My Trips */}
          {activeTab === 'trips' && (
            <div>
              <div className="welcome-section">
                <div>
                  <p className="eyebrow">YOUR ADVENTURES</p>
                  <h1>My Trips 🌍</h1>
                  <p>All your saved travel plans.</p>
                </div>

                <button
                  className="primary-button"
                  onClick={() => setActiveTab('create')}
                >
                  + Create New Trip
                </button>
              </div>

              {trips.length === 0 ? (
                <div className="empty-state">
                  <span>🧳</span>
                  <h2>No trips yet</h2>
                  <p>Your next adventure starts here.</p>
                </div>
              ) : (
                <div className="saved-trips-grid">
                  {trips.map((trip) => (
                    <div className="saved-trip-card" key={trip.id}>
                      <span className="feature-icon">🌍</span>
                      <h2>{trip.destination}</h2>
                      <p>{trip.travel_type} · {trip.travelers} travellers</p>
                      <p>
                        {trip.start_date} – {trip.end_date}
                      </p>
                      <p>
                        Budget: {trip.currency} {trip.budget}
                      </p>
                      <p>
                        Interests: {trip.interests?.join(', ') || 'None selected'}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Other feature placeholders */}
          {!['overview', 'create', 'trips'].includes(activeTab) && (
            <div className="placeholder-page">
              <h1>
                {navigation.find(
                  (item) => item.id === activeTab
                )?.label}
              </h1>
              <p>
                We'll build this feature in the upcoming steps.
              </p>
              <button
                className="primary-button"
                onClick={() => setActiveTab('overview')}
              >
                Back to overview
              </button>
            </div>
          )}

        </section>
      </main>
    </div>
  );
}

export default App;
