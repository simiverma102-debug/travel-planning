//activity suggestion


function ActivitiesTab({ trip }) {
  return (
    <div className="placeholder-page">
      <h2>Activities 🎯</h2>
      <p>Discover activities in {trip.destination}.</p>
      <p>
        Your interests: {trip.interests?.join(', ') || 'No interests selected'}
      </p>
      <p>Activity recommendations will be added here.</p>
    </div>
  );
}

export default ActivitiesTab;
