//individual trip dashboard


import { useState } from 'react';

import TripTabs from './TripTab';
import TripOverview from './TripOverview';
import BudgetTab from './BudgetTab';
import WeatherTab from './WeatherTab';
import ActivitiesTab from './ActivitiesTab';
import FlightsTab from './FlightsTab';
import HotelsTab from './HotelsTab';
import RentalCarsTab from './RentalCarsTab';

function TripDashboard({ trip, onBack }) {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="trip-dashboard">
      <button className="secondary-button" onClick={onBack}>
        ← Back to My Trips
      </button>

      <div className="welcome-section">
        <div>
          <p className="eyebrow">YOUR TRIP WORKSPACE</p>
          <h1>{trip.destination} 🌍</h1>
          <p>{trip.start_date} – {trip.end_date}</p>
          <p>
            {trip.travel_type} trip · {trip.travelers} traveller(s)
          </p>
        </div>
      </div>

      <TripTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {activeTab === 'overview' && <TripOverview trip={trip} />}
			{activeTab === 'flights' && <FlightsTab trip={trip} />}
			{activeTab === 'hotels' && <HotelsTab trip={trip} />}
			{activeTab === 'cars' && <RentalCarsTab trip={trip} />}
      {activeTab === 'budget' && <BudgetTab trip={trip} />}
      {activeTab === 'weather' && <WeatherTab trip={trip} />}
      {activeTab === 'activities' && <ActivitiesTab trip={trip} />}
    </div>
  );
}

export default TripDashboard;
