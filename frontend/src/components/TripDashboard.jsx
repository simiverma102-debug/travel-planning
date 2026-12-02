
import { useState } from 'react';

import TripTabs from './TripTab';
import TripOverview from './TripOverview';
import BudgetTab from './BudgetTab';
import WeatherTab from './WeatherTab';
import ActivitiesTab from './ActivitiesTab';
import FlightsTab from './FlightsTab';
import HotelsTab from './HotelsTab';
import RentalCarsTab from './RentalCarsTab';
import PackingListTab from './PackingListTab';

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
          <p>Everything you need for your trip, in one place.</p>
        </div>
      </div>

      <TripTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {activeTab === 'overview' && (
        <TripOverview trip={trip}
        onNavigate={setActiveTab}/>
      )}

      {activeTab === 'itinerary' && (
        <ActivitiesTab trip={trip} />
      )}

      {activeTab === 'budget' && (
        <BudgetTab trip={trip} />
      )}

      {activeTab === 'weather' && (
        <WeatherTab trip={trip} />
      )}

      {activeTab === 'flights' && (
        <FlightsTab trip={trip} />
      )}

      {activeTab === 'hotels' && (
        <HotelsTab trip={trip} />
      )}

      {activeTab === 'cars' && (
        <RentalCarsTab trip={trip} />
      )}

      {activeTab === 'packing' && (
        <PackingListTab trip={trip} />
      )}
    </div>
  );
}

export default TripDashboard;
