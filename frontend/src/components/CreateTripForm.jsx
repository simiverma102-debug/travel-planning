//new trip form

import { useState } from 'react';

const interestOptions = [
  'Adventure',
  'Food',
  'Nature',
  'Shopping',
  'Culture',
  'Relaxation',
  'Beaches',
  'History',
];

function CreateTripForm({ onSave, onCancel, initialTrip = null }) {
  const [destination, setDestination] = useState(
    initialTrip?.destination || ''
  );
  const [startDate, setStartDate] = useState(
    initialTrip?.start_date || ''
  );
  const [endDate, setEndDate] = useState(
    initialTrip?.end_date || ''
  );
  const [travelType, setTravelType] = useState(
    initialTrip?.travel_type || 'Solo'
  );
  const [travelers, setTravelers] = useState(
    initialTrip?.travelers || 1
  );
  const [budget, setBudget] = useState(
    initialTrip?.budget ?? ''
  );
  const [currency, setCurrency] = useState(
    initialTrip?.currency || 'USD'
  );
  const [interests, setInterests] = useState(
    initialTrip?.interests || []
  );

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const days =
    startDate && endDate && endDate >= startDate
      ? Math.round(
          (new Date(`${endDate}T00:00:00`) -
            new Date(`${startDate}T00:00:00`)) /
            (1000 * 60 * 60 * 24)
        ) + 1
      : 0;

  const handleInterestChange = (interest) => {
    setInterests((previous) =>
      previous.includes(interest)
        ? previous.filter((item) => item !== interest)
        : [...previous, interest]
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (days < 1) {
      setError('Please select valid travel dates.');
      return;
    }

    const tripData = {
      destination: destination.trim(),
      start_date: startDate,
      end_date: endDate,
      travel_type: travelType,
      travelers: Number(travelers),
      budget: Number(budget),
      currency,
      interests,
    };

    try {
      setSaving(true);
      await onSave(tripData);
    } catch (error) {
      setError(
        error.response?.data?.error ||
          'Unable to save your trip. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="form-container">
      <div className="form-heading">
        <p className="eyebrow">START YOUR JOURNEY</p>
        <h1>{initialTrip ? 'Edit your trip ✏️' : 'Create a new trip ✈️'}</h1>
        <p>{initialTrip
          ? 'Update your travel plans.'
          : 'Tell us about your travel plans.'}</p>
      </div>

      <form onSubmit={handleSubmit} className="trip-form">
        <div className="form-group">
          <label>Where would you like to go?</label>
          <input
            type="text"
            placeholder="e.g. San Diego, California"
            value={destination}
            onChange={(event) => setDestination(event.target.value)}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Start date</label>
            <input
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>End date</label>
            <input
              type="date"
              min={startDate || undefined}
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              required
            />
          </div>
        </div>

        <div className="days-display">
          📅 Trip duration: <strong>{days} days</strong>
        </div>

        <div className="form-group">
          <label>Who are you travelling with?</label>
          <select
            value={travelType}
            onChange={(event) => setTravelType(event.target.value)}
          >
            <option value="Solo">Solo</option>
            <option value="Family">Family</option>
            <option value="Couple">Couple</option>
            <option value="Friends">Friends</option>
          </select>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Number of travellers</label>
            <input
              type="number"
              min="1"
              value={travelers}
              onChange={(event) => setTravelers(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Total travel budget</label>
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="e.g. 2000"
              value={budget}
              onChange={(event) => setBudget(event.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>Budget currency</label>
          <select
            value={currency}
            onChange={(event) => setCurrency(event.target.value)}
          >
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
            <option value="INR">INR (₹)</option>
            <option value="CAD">CAD ($)</option>
          </select>
        </div>

        <div className="form-group">
          <label>What are your interests?</label>
          <p className="form-hint">Select as many as you like.</p>

          <div className="interest-grid">
            {interestOptions.map((interest) => (
              <label
                key={interest}
                className={
                  interests.includes(interest)
                    ? 'interest-option selected'
                    : 'interest-option'
                }
              >
                <input
                  type="checkbox"
                  checked={interests.includes(interest)}
                  onChange={() => handleInterestChange(interest)}
                />
                {interest}
              </label>
            ))}
          </div>
        </div>

        {error && <p className="error-message">{error}</p>}

        <div className="form-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={onCancel}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="primary-button"
            disabled={saving}
          >
            {saving
              ? 'Saving...': initialTrip
              ? 'Update Trip →': 'Save My Trip →'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateTripForm;
