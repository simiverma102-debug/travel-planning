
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
  const [editingTrip, setEditingTrip] = useState(null);
  const [tripReturnPage, setTripReturnPage] = useState('trips');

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

  // Separate active trips from completed trips
  const today = new Date();
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-');

  const activeTrips = trips.filter(
    (trip) => trip.end_date >= todayString
  );

  const pastTrips = trips.filter(
    (trip) => trip.end_date < todayString
  );

  const handleNavigate = (page) => {
    setSelectedTrip(null);
    setEditingTrip(null);
    setActivePage(page);
  };

  const handleOpenTrip = (trip) => {
    setTripReturnPage(activePage);
    setEditingTrip(null);
    setSelectedTrip(trip);
  };

  const handleBackToTrips = () => {
    setSelectedTrip(null);
    setEditingTrip(null);
    setActivePage(tripReturnPage);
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

    setTripReturnPage('trips');
    setSelectedTrip(newTrip);
    setActivePage('trip');
  };

  // Open the form with an existing trip's information
  const handleEditTrip = (trip) => {
    setSelectedTrip(null);
    setEditingTrip(trip);
    setActivePage('edit');
  };

  // Update an existing trip
  const handleUpdateTrip = async (tripData) => {
    const response = await axios.put(
      `${API_URL}/api/trips/${editingTrip.id}`,
      tripData
    );

    const updatedTrip = response.data.trip;

    setTrips((previousTrips) =>
      previousTrips.map((trip) =>
        trip.id === updatedTrip.id ? updatedTrip : trip
      )
    );

    setEditingTrip(null);
    setTripReturnPage('trips');
    setSelectedTrip(updatedTrip);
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
                  pastTrips={pastTrips}
                  onOpenTrip={handleOpenTrip}
                />
              )}

              {activePage === 'create' && (
                <CreateTripForm
                  onSave={handleSaveTrip}
                  onCancel={() => setActivePage('overview')}
                />
              )}

              {activePage === 'edit' && editingTrip && (
                <CreateTripForm
                  key={editingTrip.id}
                  initialTrip={editingTrip}
                  onSave={handleUpdateTrip}
                  onCancel={() => {
                    setEditingTrip(null);
                    setActivePage('trips');
                  }}
                />
              )}

              {activePage === 'trips' && (
                <MyTrips
                  trips={activeTrips}
                  onOpenTrip={handleOpenTrip}
                  onCreateTrip={() => setActivePage('create')}
                  onEditTrip={handleEditTrip}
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
