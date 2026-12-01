//rental car details for trip


function RentalCarsTab({ trip }) {
  return (
    <div className="placeholder-page">
      <div className="feature-icon">🚗</div>
      <h2>Rent a Car</h2>
      <p>
        Find a rental car for your trip to {trip.destination}.
      </p>

      <div className="booking-card">
        <h3>Rental Car Booking</h3>
        <p>
          Explore available cars, compare rental prices, and
          choose your preferred vehicle.
          Car search will be available soon!
        </p>

        <button className="primary-button" disabled>
          Coming Soon
        </button>
      </div>
    </div>
  );
}

export default RentalCarsTab;
