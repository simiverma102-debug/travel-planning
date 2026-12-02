function MyTrips({ trips, onOpenTrip, onCreateTrip, onEditTrip }) {
  return (
    <div>
      <div className="welcome-section">
        <div>
          <p className="eyebrow">YOUR ADVENTURES</p>
          <h1>My Trips 🌍</h1>
          <p>All your saved travel plans.</p>
        </div>

        <button className="primary-button" onClick={onCreateTrip}>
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

                <button
                  type="button"
                  className="secondary-button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onEditTrip(trip);
                  }}
                >
                  ✏️ Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyTrips;