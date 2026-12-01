//trip budget


function BudgetTab({ trip }) {
  return (
    <div className="placeholder-page">
      <h2>Budget Planner 💰</h2>
      <p>Destination: {trip.destination}</p>
      <p>
        Your planned budget is {trip.currency} {trip.budget}.
      </p>
      <p>We'll build expense tracking here next.</p>
    </div>
  );
}

export default BudgetTab;
