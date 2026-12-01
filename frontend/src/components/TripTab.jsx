
const tabs = [
  { id: 'overview', label: 'Overview', icon: '📋' },
  { id: 'flights', label: 'Flights', icon: '✈️' },
  { id: 'hotels', label: 'Hotels', icon: '🏨' },
  { id: 'cars', label: 'Rental Cars', icon: '🚗' },
  { id: 'budget', label: 'Budget', icon: '💰' },
  { id: 'weather', label: 'Weather', icon: '☀️' },
  { id: 'activities', label: 'Activities', icon: '🧭' },
  { id: 'packing CheckList', label: 'CheckList', icon: '🧭' },
];

function TripTabs({ activeTab, onTabChange }) {
  return (
    <div className="trip-tabs">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={`trip-tab ${
            activeTab === tab.id ? 'active' : ''
          }`}
          onClick={() => onTabChange(tab.id)}
        >
          <span>{tab.icon}</span>
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export default TripTabs;
