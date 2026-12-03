
import { useEffect, useState } from 'react';

const API_URL = 'http://127.0.0.1:5000';

const TIME_SLOTS = [
  'Morning',
  'Lunch',
  'Afternoon',
  'Evening',
  'Dinner',
];

function getTripDays(startDate, endDate) {
  if (!startDate || !endDate) return 0;

  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);

  return Math.round((end - start) / 86400000) + 1;
}

function getDayDate(startDate, dayNumber) {
  const date = new Date(`${startDate}T12:00:00`);
  date.setDate(date.getDate() + dayNumber - 1);

  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function ActivitiesTab({ trip }) {
  const [activities, setActivities] = useState([]);
  const [selectedDay, setSelectedDay] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeForm, setActiveForm] = useState(null);
  const [activityText, setActivityText] = useState('');
  const [editingActivity, setEditingActivity] = useState(null);
  const [saving, setSaving] = useState(false);

  const totalDays = getTripDays(trip.start_date, trip.end_date);

  useEffect(() => {
    const controller = new AbortController();

    async function loadActivities() {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(
          `${API_URL}/api/trips/${trip.id}/itinerary`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('Unable to load itinerary.');
        }

        const data = await response.json();
        setActivities(data.activities || []);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadActivities();

    return () => controller.abort();
  }, [trip.id]);

  function openAddForm(timeSlot) {
    setEditingActivity(null);
    setActivityText('');
    setActiveForm(timeSlot);
  }

  function openEditForm(activity) {
    setEditingActivity(activity);
    setActivityText(activity.activity);
    setActiveForm(activity.time_slot);
  }

  function closeForm() {
    setActiveForm(null);
    setEditingActivity(null);
    setActivityText('');
  }

  async function handleSubmit(event, timeSlot) {
    event.preventDefault();

    if (!activityText.trim()) {
      setError('Please enter an activity.');
      return;
    }

    const payload = {
      day_number: selectedDay,
      time_slot: timeSlot,
      activity: activityText.trim(),
    };

    try {
      setSaving(true);
      setError('');

      const isEditing = Boolean(editingActivity);

      const url = isEditing
        ? `${API_URL}/api/trips/${trip.id}/itinerary/${editingActivity.id}`
        : `${API_URL}/api/trips/${trip.id}/itinerary`;

      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to save activity.');
      }

      if (isEditing) {
        setActivities((previous) =>
          previous.map((item) =>
            item.id === editingActivity.id
              ? { ...item, ...payload }
              : item
          )
        );
      } else {
        setActivities((previous) => [
          ...previous,
          data.activity,
        ]);
      }

      closeForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(activityId) {
    try {
      setError('');

      const response = await fetch(
        `${API_URL}/api/trips/${trip.id}/itinerary/${activityId}`,
        { method: 'DELETE' }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to delete activity.');
      }

      setActivities((previous) =>
        previous.filter((item) => item.id !== activityId)
      );
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return <div className="placeholder-page">Loading itinerary...</div>;
  }

  if (totalDays < 1) {
    return (
      <div className="placeholder-page">
        Please check your trip dates before creating an itinerary.
      </div>
    );
  }

  return (
    <div className="itinerary-page">
      <div className="itinerary-header">
        <div>
          <h2>Daily Itinerary 📅</h2>
          <p>Plan your activities in {trip.destination}.</p>
        </div>
      </div>

      {error && (
        <p className="itinerary-error">{error}</p>
      )}

      <div className="itinerary-day-buttons">
        {Array.from({ length: totalDays }, (_, index) => {
          const dayNumber = index + 1;

          return (
            <button
              key={dayNumber}
              type="button"
              className={
                selectedDay === dayNumber
                  ? 'itinerary-day-button active'
                  : 'itinerary-day-button'
              }
              onClick={() => {
                setSelectedDay(dayNumber);
                closeForm();
                setError('');
              }}
            >
              <strong>Day {dayNumber}</strong>
              <span>{getDayDate(trip.start_date, dayNumber)}</span>
            </button>
          );
        })}
      </div>

      <div className="itinerary-schedule">
        {TIME_SLOTS.map((timeSlot) => {
          const slotActivities = activities.filter(
            (item) =>
              item.day_number === selectedDay &&
              item.time_slot === timeSlot
          );

          return (
            <div className="itinerary-slot" key={timeSlot}>
              <div className="itinerary-slot-header">
                <h3>{timeSlot}</h3>

                <button
                  type="button"
                  className="itinerary-add-button"
                  onClick={() => openAddForm(timeSlot)}
                >
                  + Add Activity
                </button>
              </div>

              {slotActivities.length === 0 && activeForm !== timeSlot && (
                <p className="itinerary-empty">
                  No activities planned yet.
                </p>
              )}

              {slotActivities.map((activity) => (
                <div className="itinerary-activity" key={activity.id}>
                  <p>{activity.activity}</p>

                  <div className="itinerary-activity-actions">
                    <button
                      type="button"
                      onClick={() => openEditForm(activity)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(activity.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}

              {activeForm === timeSlot && (
                <form
                  className="itinerary-activity-form"
                  onSubmit={(event) => handleSubmit(event, timeSlot)}
                >
                  <label>
                    Activity details
                    <textarea
                      value={activityText}
                      onChange={(event) =>
                        setActivityText(event.target.value)
                      }
                      placeholder="What would you like to do?"
                      rows="3"
                      required
                    />
                  </label>

                  <div className="itinerary-form-actions">
                    <button type="submit" disabled={saving}>
                      {saving
                        ? 'Saving...'
                        : editingActivity
                          ? 'Update Activity'
                          : 'Save Activity'}
                    </button>

                    <button
                      type="button"
                      onClick={closeForm}
                      disabled={saving}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ActivitiesTab;
