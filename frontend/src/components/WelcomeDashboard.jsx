//welcome screen and create trip button

function WelcomeDashboard({ onCreateTrip, onViewTrips }) {
  const features = [
    ['📅', 'Itinerary', 'Organize your trip day by day.'],
    ['💰', 'Budget Planner', 'Keep track of travel expenses.'],
    ['🧳', 'Packing List', 'Never forget travel essentials.'],
    ['☀️', 'Weather', 'Check destination weather.'],
    ['🧭', 'Discover', 'Find activities based on interests.'],
  ];

  return (
    <>
      <div className="welcome-section">
        <div>
          <p className="eyebrow">YOUR TRAVEL SPACE</p>
          <h1>Plan your next adventure 🌍</h1>
          <p>Everything you need for a memorable trip, all in one place.</p>
        </div>

        <button className="primary-button" onClick={onCreateTrip}>
          + Create New Trip
        </button>
      </div>

      <div className="trip-banner">
        <div>
          <span className="trip-label">YOUR NEXT ADVENTURE</span>
          <h2>Where will you go next?</h2>
          <p>Start planning your next trip with TravelMate.</p>

          <button className="light-button" onClick={onCreateTrip}>
            Start planning →
          </button>
        </div>

        <span className="banner-emoji">✈️</span>
      </div>

      
    </>
  );
}

export default WelcomeDashboard;
