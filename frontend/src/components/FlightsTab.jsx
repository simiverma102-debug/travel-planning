//trip flight details


function FlightsTab({ trip }) {
  return (
    <div className="placeholder-page">
      <div className="feature-icon">✈️</div>
      <h2>Find Your Flights</h2>
      <p>
        Discover flight options for your trip to {trip.destination}.
      </p>

      <div className="booking-card">
        <h3>Flight Booking</h3>
        <p>
          Compare airlines, flight schedules, and ticket prices.
          Flight search will be available soon!
        </p>

        <button className="primary-button" disabled>
          Coming Soon
        </button>
      </div>
    </div>
  );
}

export default FlightsTab;
