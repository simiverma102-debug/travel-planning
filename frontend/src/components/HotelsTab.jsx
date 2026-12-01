//Hotel booking details


function HotelsTab({ trip }) {
  return (
    <div className="placeholder-page">
      <div className="feature-icon">🏨</div>
      <h2>Find Your Stay</h2>
      <p>
        Explore accommodation options in {trip.destination}.
      </p>

      <div className="booking-card">
        <h3>Hotel Booking</h3>
        <p>
          Discover hotels, compare prices, and explore amenities.
          Hotel search will be available soon!
        </p>

        <button className="primary-button" disabled>
          Coming Soon
        </button>
      </div>
    </div>
  );
}

export default HotelsTab;
