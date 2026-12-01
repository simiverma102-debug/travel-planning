//selected trip information


function TripOverview({ trip }) {
  return (
    <div className="feature-grid">
      <div className="feature-card">
        <span className="feature-icon">💰</span>
        <h3>Trip Budget</h3>
        <p>Planned budget: {trip.currency} {trip.budget}</p>
      </div>

      <div className="feature-card">
        <span className="feature-icon">🎯</span>
        <h3>Interests</h3>
        <p>
          {Array.isArray(trip.interests)
            ? trip.interests.join(', ')
            : 'No interests selected'}
        </p>
      </div>

      <div className="feature-card">
        <span className="feature-icon">🧳</span>
        <h3>Travelers</h3>
        <p>{trip.travelers} traveler(s)</p>
      </div>
    </div>
  );
}

export default TripOverview;
