import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { DEMO_MODE, db } from '../../config/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { FiUsers, FiCalendar, FiTrendingUp, FiActivity } from 'react-icons/fi';

// Demo mode localStorage keys
const DEMO_MEMBERS_KEY = 'clubmanager_members';
const DEMO_EVENTS_KEY = 'clubmanager_events';

function getDemoMembers() {
  const data = localStorage.getItem(DEMO_MEMBERS_KEY);
  return data ? JSON.parse(data) : [];
}

function getDemoEvents() {
  const data = localStorage.getItem(DEMO_EVENTS_KEY);
  return data ? JSON.parse(data) : [];
}

function Dashboard() {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState({
    totalMembers: 0,
    totalEvents: 0,
    upcomingEvents: 0,
    recentMembers: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentEvents, setRecentEvents] = useState([]);

  useEffect(() => {
    async function fetchStats() {
      if (!currentUser) return;

      try {
        let membersData, eventsData;

        if (DEMO_MODE) {
          // Demo mode: fetch from localStorage
          const allMembers = getDemoMembers();
          membersData = allMembers.filter(m => m.userId === currentUser.uid);
          
          const allEvents = getDemoEvents();
          eventsData = allEvents.filter(e => e.userId === currentUser.uid);
        } else {
          // Firebase mode
          const membersQuery = query(
            collection(db, 'members'),
            where('userId', '==', currentUser.uid)
          );
          const membersSnapshot = await getDocs(membersQuery);
          membersData = membersSnapshot.docs.map(doc => doc.data());

          const eventsQuery = query(
            collection(db, 'events'),
            where('userId', '==', currentUser.uid)
          );
          const eventsSnapshot = await getDocs(eventsQuery);
          eventsData = eventsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        }

        const totalMembers = membersData.length;
        const totalEvents = eventsData.length;

        // Calculate upcoming events
        const now = new Date();
        const upcomingEventsCount = eventsData.filter(event => new Date(event.date) >= now).length;

        // Get recent events (next 5)
        const sortedEvents = eventsData
          .filter(event => new Date(event.date) >= now)
          .sort((a, b) => new Date(a.date) - new Date(b.date))
          .slice(0, 5);

        // Count members added in last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const recentMembersCount = membersData.filter(member => {
          const joiningDate = new Date(member.joiningDate);
          return joiningDate >= thirtyDaysAgo;
        }).length;

        setStats({
          totalMembers,
          totalEvents,
          upcomingEvents: upcomingEventsCount,
          recentMembers: recentMembersCount
        });
        setRecentEvents(sortedEvents);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, [currentUser]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner large"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Welcome back, {currentUser?.displayName || 'User'}!</p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon members">
            <FiUsers />
          </div>
          <div className="stat-content">
            <h3>Total Members</h3>
            <p className="stat-number">{stats.totalMembers}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon events">
            <FiCalendar />
          </div>
          <div className="stat-content">
            <h3>Total Events</h3>
            <p className="stat-number">{stats.totalEvents}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon upcoming">
            <FiTrendingUp />
          </div>
          <div className="stat-content">
            <h3>Upcoming Events</h3>
            <p className="stat-number">{stats.upcomingEvents}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon recent">
            <FiActivity />
          </div>
          <div className="stat-content">
            <h3>New Members (30d)</h3>
            <p className="stat-number">{stats.recentMembers}</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="dashboard-section">
        <h2>Quick Actions</h2>
        <div className="quick-actions">
          <Link to="/dashboard/members" className="action-card">
            <FiUsers />
            <span>Manage Members</span>
          </Link>
          <Link to="/dashboard/events" className="action-card">
            <FiCalendar />
            <span>Manage Events</span>
          </Link>
        </div>
      </div>

      {/* Upcoming Events */}
      <div className="dashboard-section">
        <h2>Upcoming Events</h2>
        {recentEvents.length > 0 ? (
          <div className="events-preview">
            {recentEvents.map(event => (
              <div key={event.id} className="event-preview-card">
                <div className="event-date-badge">
                  <span className="day">{new Date(event.date).getDate()}</span>
                  <span className="month">{new Date(event.date).toLocaleString('default', { month: 'short' })}</span>
                </div>
                <div className="event-info">
                  <h4>{event.title}</h4>
                  <p>{event.venue}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state small">
            <p>No upcoming events. <Link to="/dashboard/events">Create one!</Link></p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
