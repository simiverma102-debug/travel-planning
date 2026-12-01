//Main navigation


function Sidebar({ activePage, onNavigate, selectedTrip }) {
  return (
    <aside className="sidebar">
    <div className="brand">
        <span className="brand-icon">✈️</span>
        <span>TravelMate</span>
    </div>

    <p className="menu-heading">TRIP WORKSPACE</p>

    <nav className="navigation">
      <button
        className={activePage === 'overview' ? 'nav-item active' : 'nav-item'}
        onClick={() => onNavigate('overview')}
        >
        🏠 Overview
        </button>

        <button
        className={activePage === 'trips' ? 'nav-item active' : 'nav-item'}
        onClick={() => onNavigate('trips')}
        >
        🌍 My Trips
        </button>
    </nav>

    {selectedTrip && (
      <div className="sidebar-trip">
      <p className="menu-heading">CURRENT TRIP</p>
      <p>{selectedTrip.destination}</p>
      </div>
    )}

      <div className="sidebar-footer">
        <p>Made for your next adventure 🌍</p>
      </div>
      </aside>
    );
  }

export default Sidebar;
