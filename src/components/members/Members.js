import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { DEMO_MODE, db } from '../../config/firebase';
import { collection, addDoc, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { 
  FiPlus, 
  FiSearch, 
  FiTrash2, 
  FiUser, 
  FiMail, 
  FiBriefcase,
  FiCalendar,
  FiX
} from 'react-icons/fi';

// Demo mode localStorage keys
const DEMO_MEMBERS_KEY = 'clubmanager_members';

function getDemoMembers() {
  const data = localStorage.getItem(DEMO_MEMBERS_KEY);
  return data ? JSON.parse(data) : [];
}

function saveDemoMembers(members) {
  localStorage.setItem(DEMO_MEMBERS_KEY, JSON.stringify(members));
}

function Members() {
  const { currentUser } = useAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: '',
    joiningDate: new Date().toISOString().split('T')[0]
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch members
  useEffect(() => {
    fetchMembers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  async function fetchMembers() {
    if (!currentUser) return;

    try {
      if (DEMO_MODE) {
        // Demo mode: fetch from localStorage
        const allMembers = getDemoMembers();
        const userMembers = allMembers.filter(m => m.userId === currentUser.uid);
        setMembers(userMembers.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      } else {
        // Firebase mode
        const membersQuery = query(
          collection(db, 'members'),
          where('userId', '==', currentUser.uid)
        );
        const snapshot = await getDocs(membersQuery);
        const membersData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        // Sort by createdAt in JavaScript
        membersData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setMembers(membersData);
      }
    } catch (error) {
      console.error('Error fetching members:', error);
      setError('Failed to load members: ' + error.message);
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
        const allMembers = getDemoMembers();
        const newMember = {
          ...formData,
          id: 'member_' + Date.now(),
          userId: currentUser.uid,
          createdAt: new Date().toISOString()
        };
        allMembers.push(newMember);
        saveDemoMembers(allMembers);
      } else {
        // Firebase mode
        await addDoc(collection(db, 'members'), {
          ...formData,
          userId: currentUser.uid,
          createdAt: new Date().toISOString()
        });
      }

      setSuccess('Member added successfully!');
      setFormData({
        name: '',
        email: '',
        department: '',
        joiningDate: new Date().toISOString().split('T')[0]
      });
      setShowModal(false);
      fetchMembers();

      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Error adding member:', error);
      setError('Failed to add member: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(memberId) {
    if (!window.confirm('Are you sure you want to delete this member?')) return;

    try {
      if (DEMO_MODE) {
        // Demo mode: delete from localStorage
        const allMembers = getDemoMembers();
        const updatedMembers = allMembers.filter(m => m.id !== memberId);
        saveDemoMembers(updatedMembers);
      } else {
        // Firebase mode
        await deleteDoc(doc(db, 'members', memberId));
      }
      setMembers(members.filter(m => m.id !== memberId));
      setSuccess('Member deleted successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Error deleting member:', error);
      setError('Failed to delete member');
    }
  }

  // Filter members based on search
  const filteredMembers = members.filter(member => 
    member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner large"></div>
        <p>Loading members...</p>
      </div>
    );
  }

  return (
    <div className="members-page">
      <div className="page-header">
        <div>
          <h1>Club Members</h1>
          <p>Manage your club membership</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <FiPlus /> Add Member
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Search Bar */}
      <div className="search-bar">
        <FiSearch className="search-icon" />
        <input
          type="text"
          placeholder="Search by name or department..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Members Table */}
      {filteredMembers.length > 0 ? (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMembers.map(member => (
                <tr key={member.id}>
                  <td>
                    <div className="member-name">
                      <div className="avatar small">
                        {member.name.charAt(0).toUpperCase()}
                      </div>
                      {member.name}
                    </div>
                  </td>
                  <td>{member.email}</td>
                  <td>
                    <span className="badge">{member.department}</span>
                  </td>
                  <td>{new Date(member.joiningDate).toLocaleDateString()}</td>
                  <td>
                    <button 
                      className="btn btn-icon btn-danger"
                      onClick={() => handleDelete(member.id)}
                      title="Delete member"
                    >
                      <FiTrash2 />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <FiUser className="empty-icon" />
          <h3>No members found</h3>
          <p>{searchTerm ? 'Try a different search term' : 'Add your first club member'}</p>
          {!searchTerm && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <FiPlus /> Add Member
            </button>
          )}
        </div>
      )}

      {/* Mobile Cards View */}
      {filteredMembers.length > 0 && (
        <div className="members-cards">
          {filteredMembers.map(member => (
            <div key={member.id} className="member-card">
              <div className="member-card-header">
                <div className="avatar">
                  {member.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h4>{member.name}</h4>
                  <span className="badge">{member.department}</span>
                </div>
              </div>
              <div className="member-card-body">
                <p><FiMail /> {member.email}</p>
                <p><FiCalendar /> Joined: {new Date(member.joiningDate).toLocaleDateString()}</p>
              </div>
              <div className="member-card-actions">
                <button 
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(member.id)}
                >
                  <FiTrash2 /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Member Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New Member</h2>
              <button className="btn btn-icon" onClick={() => setShowModal(false)}>
                <FiX />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label htmlFor="name">
                  <FiUser className="input-icon" />
                  Full Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter member's name"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">
                  <FiMail className="input-icon" />
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter email address"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="department">
                  <FiBriefcase className="input-icon" />
                  Department
                </label>
                <input
                  type="text"
                  id="department"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  placeholder="e.g., Computer Science"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="joiningDate">
                  <FiCalendar className="input-icon" />
                  Joining Date
                </label>
                <input
                  type="date"
                  id="joiningDate"
                  name="joiningDate"
                  value={formData.joiningDate}
                  onChange={handleChange}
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
                  {submitting ? <span className="loading-spinner"></span> : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Members;
