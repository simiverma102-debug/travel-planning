import { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [message, setMessage] = useState('');

  useEffect(() => {
    axios
      .get('http://127.0.0.1:5000/api/health')
      .then((response) => {
        setMessage(response.data.message);
      })
      .catch((error) => {
        console.error('API connection error:', error);
        setMessage('Unable to connect to backend');
      });
  }, []);

  return (
    <div className="app">
      <h1>Travel Planner ✈️</h1>
      <p>Plan your next adventure with us!</p>

      <div className="status">
        <h2>Backend Connection</h2>
        <p>{message || 'Connecting...'}</p>
      </div>
    </div>
  );
}

export default App;
