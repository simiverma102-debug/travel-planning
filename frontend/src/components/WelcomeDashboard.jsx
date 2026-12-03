
function WelcomeDashboard({
  onCreateTrip,
  onViewTrips,
  pastTrips,
  onOpenTrip,
}) {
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

      {/* Past Trips */}
      {pastTrips.length > 0 && (
        <div className="past-trips-section">
          <div className="welcome-section">
            <div>
              <p className="eyebrow">YOUR MEMORIES</p>
              <h2>Past Trips 🌴</h2>
              <p>Your completed travel adventures.</p>
            </div>
          </div>

          <div className="saved-trips-grid">
            {pastTrips.map((trip) => (
              <div
                className="saved-trip-card"
                key={trip.id}
                role="button"
                tabIndex={0}
                onClick={() => onOpenTrip(trip)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onOpenTrip(trip);
                  }
                }}
              >
                <span className="feature-icon">🌍</span>

                <h2>{trip.destination}</h2>

                <p>
                  {trip.travel_type} · {trip.travelers} travellers
                </p>

                <p>
                  {trip.start_date} – {trip.end_date}
                </p>

                <p>
                  Budget: {trip.currency} {trip.budget}
                </p>

                <p>
                  Interests: {trip.interests?.join(', ') || 'None selected'}
                </p>

                <div className="trip-card-actions">
                  <span>View trip →</span>
                  <span className="completed-trip-label">
                    ✓ Completed
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

export default WelcomeDashboard;
