//destination weather


function WeatherTab({ trip }) {
  return (
    <div className="placeholder-page">
      <h2>Weather ☀️</h2>
      <p>Destination: {trip.destination}</p>
      <p>Weather information for your travel dates will appear here.</p>
    </div>
  );
}

export default WeatherTab;
