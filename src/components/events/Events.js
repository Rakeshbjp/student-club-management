import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { DEMO_MODE, db } from '../../config/firebase';
import { collection, addDoc, query, where, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { 
  FiPlus, 
  FiTrash2, 
  FiCalendar,
  FiMapPin,
  FiFileText,
  FiX,
  FiUsers,
  FiCheck,
  FiClock
} from 'react-icons/fi';

// Demo mode localStorage keys
const DEMO_EVENTS_KEY = 'clubmanager_events';
const DEMO_MEMBERS_KEY = 'clubmanager_members';

function getDemoEvents() {
  const data = localStorage.getItem(DEMO_EVENTS_KEY);
  return data ? JSON.parse(data) : [];
}

function saveDemoEvents(events) {
  localStorage.setItem(DEMO_EVENTS_KEY, JSON.stringify(events));
}

function getDemoMembers() {
  const data = localStorage.getItem(DEMO_MEMBERS_KEY);
  return data ? JSON.parse(data) : [];
}

function Events() {
  const { currentUser } = useAuth();
  const [events, setEvents] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    date: '',
    description: '',
    venue: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch events and members
  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  async function fetchData() {
    if (!currentUser) return;

    try {
      if (DEMO_MODE) {
        // Demo mode: fetch from localStorage
        const allEvents = getDemoEvents();
        const userEvents = allEvents.filter(e => e.userId === currentUser.uid);
        setEvents(userEvents.sort((a, b) => new Date(a.date) - new Date(b.date)));

        const allMembers = getDemoMembers();
        const userMembers = allMembers.filter(m => m.userId === currentUser.uid);
        setMembers(userMembers);
      } else {
        // Firebase mode: Fetch events
        const eventsQuery = query(
          collection(db, 'events'),
          where('userId', '==', currentUser.uid)
        );
        const eventsSnapshot = await getDocs(eventsQuery);
        const eventsData = eventsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        // Sort by date in JavaScript
        eventsData.sort((a, b) => new Date(a.date) - new Date(b.date));
        setEvents(eventsData);

        // Fetch members for attendance
        const membersQuery = query(
          collection(db, 'members'),
          where('userId', '==', currentUser.uid)
        );
        const membersSnapshot = await getDocs(membersQuery);
        const membersData = membersSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setMembers(membersData);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Failed to load events: ' + error.message);
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      if (DEMO_MODE) {
        // Demo mode: save to localStorage
        const allEvents = getDemoEvents();
        const newEvent = {
          ...formData,
          id: 'event_' + Date.now(),
          userId: currentUser.uid,
          attendance: [],
          createdAt: new Date().toISOString()
        };
        allEvents.push(newEvent);
        saveDemoEvents(allEvents);
      } else {
        // Firebase mode
        await addDoc(collection(db, 'events'), {
          ...formData,
          userId: currentUser.uid,
          attendance: [],
          createdAt: new Date().toISOString()
        });
      }

      setSuccess('Event created successfully!');
      setFormData({
        title: '',
        date: '',
        description: '',
        venue: ''
      });
      setShowModal(false);
      fetchData();

      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Error creating event:', error);
      setError('Failed to create event: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(eventId) {
    if (!window.confirm('Are you sure you want to delete this event?')) return;

    try {
      if (DEMO_MODE) {
        // Demo mode: delete from localStorage
        const allEvents = getDemoEvents();
        const updatedEvents = allEvents.filter(e => e.id !== eventId);
        saveDemoEvents(updatedEvents);
      } else {
        // Firebase mode
        await deleteDoc(doc(db, 'events', eventId));
      }
      setEvents(events.filter(e => e.id !== eventId));
      setSuccess('Event deleted successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Error deleting event:', error);
      setError('Failed to delete event');
    }
  }

  function openAttendanceModal(event) {
    setSelectedEvent(event);
    setShowAttendanceModal(true);
  }

  async function toggleAttendance(memberId) {
    if (!selectedEvent) return;

    const currentAttendance = selectedEvent.attendance || [];
    const newAttendance = currentAttendance.includes(memberId)
      ? currentAttendance.filter(id => id !== memberId)
      : [...currentAttendance, memberId];

    try {
      if (DEMO_MODE) {
        // Demo mode: update localStorage
        const allEvents = getDemoEvents();
        const updatedEvents = allEvents.map(e => 
          e.id === selectedEvent.id ? { ...e, attendance: newAttendance } : e
        );
        saveDemoEvents(updatedEvents);
      } else {
        // Firebase mode
        await updateDoc(doc(db, 'events', selectedEvent.id), {
          attendance: newAttendance
        });
      }

      // Update local state
      setSelectedEvent({ ...selectedEvent, attendance: newAttendance });
      setEvents(events.map(e => 
        e.id === selectedEvent.id 
          ? { ...e, attendance: newAttendance }
          : e
      ));
    } catch (error) {
      console.error('Error updating attendance:', error);
      setError('Failed to update attendance');
    }
  }

  function isUpcoming(dateStr) {
    return new Date(dateStr) >= new Date();
  }

  function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short',
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  }

  const upcomingEvents = events.filter(e => isUpcoming(e.date));
  const pastEvents = events.filter(e => !isUpcoming(e.date));

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner large"></div>
        <p>Loading events...</p>
      </div>
    );
  }

  return (
    <div className="events-page">
      <div className="page-header">
        <div>
          <h1>Club Events</h1>
          <p>Manage your club events and attendance</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <FiPlus /> Create Event
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Upcoming Events */}
      <div className="events-section">
        <h2><FiClock /> Upcoming Events ({upcomingEvents.length})</h2>
        {upcomingEvents.length > 0 ? (
          <div className="events-grid">
            {upcomingEvents.map(event => (
              <div key={event.id} className="event-card upcoming">
                <div className="event-card-header">
                  <div className="event-date-badge">
                    <span className="day">{new Date(event.date).getDate()}</span>
                    <span className="month">{new Date(event.date).toLocaleString('default', { month: 'short' })}</span>
                  </div>
                  <div className="event-status">
                    <span className="badge badge-success">Upcoming</span>
                  </div>
                </div>
                <div className="event-card-body">
                  <h3>{event.title}</h3>
                  <p className="event-venue"><FiMapPin /> {event.venue}</p>
                  <p className="event-description">{event.description}</p>
                  <p className="event-full-date"><FiCalendar /> {formatDate(event.date)}</p>
                </div>
                <div className="event-card-footer">
                  <div className="attendance-count">
                    <FiUsers /> {(event.attendance || []).length} attendees
                  </div>
                  <div className="event-actions">
                    <button 
                      className="btn btn-secondary btn-sm"
                      onClick={() => openAttendanceModal(event)}
                    >
                      <FiCheck /> Attendance
                    </button>
                    <button 
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(event.id)}
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state small">
            <p>No upcoming events. Create one to get started!</p>
          </div>
        )}
      </div>

      {/* Past Events */}
      {pastEvents.length > 0 && (
        <div className="events-section">
          <h2>Past Events ({pastEvents.length})</h2>
          <div className="events-grid">
            {pastEvents.map(event => (
              <div key={event.id} className="event-card past">
                <div className="event-card-header">
                  <div className="event-date-badge">
                    <span className="day">{new Date(event.date).getDate()}</span>
                    <span className="month">{new Date(event.date).toLocaleString('default', { month: 'short' })}</span>
                  </div>
                  <div className="event-status">
                    <span className="badge badge-muted">Past</span>
                  </div>
                </div>
                <div className="event-card-body">
                  <h3>{event.title}</h3>
                  <p className="event-venue"><FiMapPin /> {event.venue}</p>
                  <p className="event-description">{event.description}</p>
                </div>
                <div className="event-card-footer">
                  <div className="attendance-count">
                    <FiUsers /> {(event.attendance || []).length} attended
                  </div>
                  <div className="event-actions">
                    <button 
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(event.id)}
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {events.length === 0 && (
        <div className="empty-state">
          <FiCalendar className="empty-icon" />
          <h3>No events yet</h3>
          <p>Create your first club event</p>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <FiPlus /> Create Event
          </button>
        </div>
      )}

      {/* Create Event Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Event</h2>
              <button className="btn btn-icon" onClick={() => setShowModal(false)}>
                <FiX />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label htmlFor="title">
                  <FiFileText className="input-icon" />
                  Event Title
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Enter event title"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="date">
                  <FiCalendar className="input-icon" />
                  Event Date
                </label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="venue">
                  <FiMapPin className="input-icon" />
                  Venue
                </label>
                <input
                  type="text"
                  id="venue"
                  name="venue"
                  value={formData.venue}
                  onChange={handleChange}
                  placeholder="e.g., Main Auditorium"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">
                  <FiFileText className="input-icon" />
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe the event..."
                  rows="3"
                  required
                />
              </div>

              <div className="modal-actions">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting ? <span className="loading-spinner"></span> : 'Create Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Attendance Modal */}
      {showAttendanceModal && selectedEvent && (
        <div className="modal-overlay" onClick={() => setShowAttendanceModal(false)}>
          <div className="modal modal-large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>Mark Attendance</h2>
                <p>{selectedEvent.title}</p>
              </div>
              <button className="btn btn-icon" onClick={() => setShowAttendanceModal(false)}>
                <FiX />
              </button>
            </div>
            <div className="attendance-content">
              {members.length > 0 ? (
                <div className="attendance-list">
                  {members.map(member => (
                    <div 
                      key={member.id} 
                      className={`attendance-item ${(selectedEvent.attendance || []).includes(member.id) ? 'present' : ''}`}
                      onClick={() => toggleAttendance(member.id)}
                    >
                      <div className="member-info">
                        <div className="avatar small">
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h4>{member.name}</h4>
                          <span>{member.department}</span>
                        </div>
                      </div>
                      <div className="attendance-checkbox">
                        {(selectedEvent.attendance || []).includes(member.id) ? (
                          <FiCheck className="checked" />
                        ) : (
                          <div className="unchecked"></div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state small">
                  <p>No members to show. Add members first!</p>
                </div>
              )}
              <div className="attendance-summary">
                <p>
                  <strong>{(selectedEvent.attendance || []).length}</strong> of <strong>{members.length}</strong> members marked present
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Events;
