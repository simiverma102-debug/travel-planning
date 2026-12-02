//checklist for trip

function PackingListTab({ trip }) {
  return (
    <div className="feature-card">
      <h2>🧳 Packing List</h2>
      <p>
        Your packing checklist for {trip.destination} will appear here.
      </p>
    </div>
  );
}

export default PackingListTab;
