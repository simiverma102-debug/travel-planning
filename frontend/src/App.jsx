
import { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

import Sidebar from './components/SideBar';
import WelcomeDashboard from './components/WelcomeDashboard';
import CreateTripForm from './components/CreateTripForm';
import MyTrips from './components/MyTrips';
import TripDashboard from './components/TripDashboard';

const API_URL = 'http://127.0.0.1:5000';

function App() {
  const [activePage, setActivePage] = useState('overview');
  const [apiStatus, setApiStatus] = useState('Checking...');
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);

  // Check backend and load saved trips
  useEffect(() => {
    axios
      .get(`${API_URL}/api/health`)
      .then((response) => {
        setApiStatus(response.data.status);
      })
      .catch(() => {
        setApiStatus('offline');
      });

    axios
      .get(`${API_URL}/api/trips`)
      .then((response) => {
        setTrips(response.data.trips);
      })
      .catch((error) => {
        console.error('Unable to load trips:', error);
      });
  }, []);

  // Navigate between main dashboard pages
  const handleNavigate = (page) => {
    setSelectedTrip(null);
    setActivePage(page);
  };

  // Open an existing trip
  const handleOpenTrip = (trip) => {
    setSelectedTrip(trip);
  };

  // Return to My Trips
  const handleBackToTrips = () => {
    setSelectedTrip(null);
    setActivePage('trips');
  };

  // Save a new trip
  const handleSaveTrip = async (tripData) => {
    const response = await axios.post(
      `${API_URL}/api/trips`,
      tripData
    );

    const newTrip = response.data.trip;

    setTrips((previousTrips) => [
      newTrip,
      ...previousTrips,
    ]);

    // Automatically open the newly saved trip
    setSelectedTrip(newTrip);
    setActivePage('trip');
  };

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        selectedTrip={selectedTrip}
      />

      <main className="main-content">
        <header className="topbar">
          <span>My Travel Planner</span>

          <span className="backend-status">
            ● Backend: {apiStatus}
          </span>
        </header>

        <section className="page-content">
          {selectedTrip ? (
            <TripDashboard
              trip={selectedTrip}
              onBack={handleBackToTrips}
            />
          ) : (
            <>
              {activePage === 'overview' && (
                <WelcomeDashboard
                  onCreateTrip={() => setActivePage('create')}
                  onViewTrips={() => setActivePage('trips')}
                />
              )}

              {activePage === 'create' && (
                <CreateTripForm
                  onSave={handleSaveTrip}
                  onCancel={() => setActivePage('overview')}
                />
              )}

              {activePage === 'trips' && (
                <MyTrips
                  trips={trips}
                  onOpenTrip={handleOpenTrip}
                  onCreateTrip={() => setActivePage('create')}
                />
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
