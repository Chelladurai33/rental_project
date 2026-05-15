import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  Users, Car, Shield, UserCheck, Trash2,
  CheckCircle, XCircle, Search, Filter, ClipboardList
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AdminDashboard() {
  const { user: currentUser } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const usersRes    = await axios.get('http://localhost:5000/api/admin/users');
      const vehiclesRes = await axios.get('http://localhost:5000/api/admin/vehicles');
      setUsers(Array.isArray(usersRes.data) ? usersRes.data : []);
      setVehicles(Array.isArray(vehiclesRes.data) ? vehiclesRes.data : []);
    } catch (error) {
      toast.error('Failed to fetch admin data');
      setUsers([]); setVehicles([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await axios.put(`http://localhost:5000/api/admin/users/${userId}/role`, { role: newRole });
      toast.success('User role updated');
      setUsers(users.map(u => u._id === userId ? { ...u, role: newRole } : u));
    } catch { toast.error('Failed to update role'); }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/admin/users/${userId}`);
      toast.success('User deleted');
      setUsers(users.filter(u => u._id !== userId));
    } catch { toast.error('Failed to delete user'); }
  };

  const handleVehicleStatus = async (vehicleId, status) => {
    try {
      const res = await axios.put(`http://localhost:5000/api/admin/vehicles/${vehicleId}/status`, { status });
      toast.success(`Vehicle ${status}`);
      setVehicles(vehicles.map(v => v._id === vehicleId ? res.data.vehicle : v));
    } catch { toast.error(`Failed to ${status} vehicle`); }
  };

  const handleDeleteVehicle = async (vehicleId) => {
    if (!window.confirm('Are you sure you want to delete this vehicle?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/admin/vehicles/${vehicleId}`);
      toast.success('Vehicle deleted');
      setVehicles(vehicles.filter(v => v._id !== vehicleId));
    } catch { toast.error('Failed to delete vehicle'); }
  };

  const filteredUsers = (users || []).filter(user => {
    if (user.role === 'part-time' && !user.isVerified) return false;
    const q = searchQuery.toLowerCase();
    return (user?.name?.toLowerCase() || '').includes(q) || (user?.email?.toLowerCase() || '').includes(q);
  });

  const filteredVehicles = (vehicles || []).filter(vehicle => {
    const q = searchQuery.toLowerCase();
    const matchSearch = (vehicle?.brand?.toLowerCase() || '').includes(q) ||
                        (vehicle?.model?.toLowerCase() || '').includes(q) ||
                        (vehicle?.vehicleNumber?.toLowerCase() || '').includes(q);
    const matchFilter = filter === 'all' || vehicle?.status === filter;
    return matchSearch && matchFilter;
  });

  if (loading) return <LoadingSpinner />;

  /* ─── styles ─── */
  const card = {
    background: 'rgba(10,33,29,0.85)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(196,164,132,0.15)',
    borderRadius: '20px',
  };

  const thStyle = {
    padding: '1rem 1.25rem',
    fontFamily: 'var(--font-body)',
    fontSize: '0.65rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    color: 'var(--clr-gold)',
    background: 'rgba(0,0,0,0.2)',
    borderBottom: '1px solid rgba(196,164,132,0.12)',
    textAlign: 'left',
    whiteSpace: 'nowrap',
  };

  const tdStyle = {
    padding: '1rem 1.25rem',
    borderBottom: '1px solid rgba(196,164,132,0.06)',
    verticalAlign: 'middle',
  };

  const deleteBtn = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.4rem',
    padding: '0.45rem 0.875rem',
    background: 'rgba(170,51,51,0.12)',
    color: '#e07070',
    border: '1px solid rgba(170,51,51,0.25)',
    borderRadius: '999px',
    fontSize: '0.75rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.18s ease',
    fontFamily: 'var(--font-body)',
    letterSpacing: '0.04em',
    whiteSpace: 'nowrap',
  };

  return (
    <div className="admin-dashboard fade-in" style={{ minHeight: '100vh', background: '#040e0c', paddingBottom: '4rem' }}>
      <div className="container py-12">

        {/* Header */}
        <header style={{ marginBottom: '2.5rem', paddingBottom: '1.75rem', borderBottom: '1px solid rgba(196,164,132,0.1)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1.5rem' }}>
          <div>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.65rem', fontWeight: 500, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--clr-gold)', marginBottom: '0.5rem' }}>
              Admin Portal
            </p>
            <h1 style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 400, fontStyle: 'italic', color: 'var(--clr-cream)', marginBottom: '0.25rem' }}>
              System Control
            </h1>
            <p style={{ color: 'var(--clr-text-dark2)', fontSize: '0.875rem', letterSpacing: '0.04em' }}>
              Oversee platform operations and manage core assets
            </p>
          </div>

          {/* Tab switcher */}
          <div style={{ display: 'flex', gap: '0.375rem', background: 'rgba(0,0,0,0.2)', padding: '4px', borderRadius: '999px', border: '1px solid rgba(196,164,132,0.1)' }}>
            {[
              { key: 'users',    label: 'Users',    icon: <Users size={15}/>,         count: users.length },
              { key: 'vehicles', label: 'Vehicles', icon: <Car size={15}/>,           count: vehicles.length },
              { key: 'requests', label: 'Requests', icon: <ClipboardList size={15}/>, count: null },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => tab.key === 'requests' ? navigate('/admin/requests') : setActiveTab(tab.key)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                  padding: '0.6rem 1.25rem',
                  borderRadius: '999px',
                  border: 'none',
                  fontFamily: 'var(--font-body)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  transition: 'all 0.22s ease',
                  ...(activeTab === tab.key
                    ? { background: 'var(--clr-gold)', color: 'var(--clr-dark)', boxShadow: '0 4px 14px rgba(196,164,132,0.3)' }
                    : { background: 'transparent', color: 'var(--clr-text-dark2)' }),
                }}
              >
                {tab.icon} {tab.label}
                {tab.count !== null && (
                  <span style={{ fontSize: '0.65rem', opacity: 0.7 }}>({tab.count})</span>
                )}
              </button>
            ))}
          </div>
        </header>

        {/* Search + Filter Bar */}
        <div style={{ ...card, padding: '1rem 1.25rem', marginBottom: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.875rem', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: '220px', display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(196,164,132,0.06)', border: '1px solid rgba(196,164,132,0.15)', borderRadius: '999px', padding: '0.6rem 1.1rem' }}>
            <Search size={15} style={{ color: 'var(--clr-gold)', flexShrink: 0 }} />
            <input
              type="text"
              placeholder={activeTab === 'users' ? 'Search by name or email...' : 'Search brand, model, or number...'}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ flex: 1, background: 'none', border: 'none', outline: 'none', color: 'var(--clr-cream)', fontSize: '0.875rem', fontFamily: 'var(--font-body)' }}
            />
          </div>

          {activeTab === 'vehicles' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <Filter size={14} style={{ color: 'var(--clr-text-dark2)' }} />
              <select
                value={filter}
                onChange={e => setFilter(e.target.value)}
                className="admin-select"
                style={{ padding: '0.55rem 1rem' }}
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          )}
        </div>

        {/* Table Card */}
        <div style={{ ...card, overflow: 'hidden' }}>
          {activeTab === 'users' ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                <colgroup>
                  <col style={{ width: '35%' }} />
                  <col style={{ width: '22%' }} />
                  <col style={{ width: '22%' }} />
                  <col style={{ width: '21%' }} />
                </colgroup>
                <thead>
                  <tr>
                    <th style={thStyle}>User Information</th>
                    <th style={thStyle}>System Role</th>
                    <th style={thStyle}>Account Status</th>
                    <th style={{ ...thStyle, textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(user => (
                    <tr key={user._id} style={{ transition: 'background 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(196,164,132,0.03)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <td style={tdStyle}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(196,164,132,0.1)', border: '1px solid rgba(196,164,132,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <span style={{ fontFamily: 'var(--font-head)', fontSize: '1rem', color: 'var(--clr-gold)', fontStyle: 'italic' }}>
                              {user.name?.charAt(0)?.toUpperCase()}
                            </span>
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <p style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--clr-cream)', marginBottom: '0.15rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</p>
                            <p style={{ fontSize: '0.78rem', color: 'var(--clr-text-dark2)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td style={tdStyle}>
                        <select
                          value={user.role}
                          onChange={e => handleRoleChange(user._id, e.target.value)}
                          className="admin-select"
                          disabled={currentUser && user._id === currentUser._id}
                          title={currentUser && user._id === currentUser._id ? "You cannot change your own role" : ""}
                        >
                          <option value="user">User</option>
                          <option value="part-time">Part-Time</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td style={tdStyle}>
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                          padding: '0.25rem 0.875rem', borderRadius: '999px',
                          fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
                          fontFamily: 'var(--font-body)',
                          ...(user.isVerified
                            ? { background: 'rgba(46,125,107,0.15)', color: '#4caf93', border: '1px solid rgba(46,125,107,0.25)' }
                            : { background: 'rgba(184,134,11,0.15)', color: '#d4a017', border: '1px solid rgba(184,134,11,0.25)' }),
                        }}>
                          {user.isVerified ? '✓ Verified' : '⏳ Unverified'}
                        </span>
                      </td>
                      <td style={{ ...tdStyle, textAlign: 'center' }}>
                        <button
                          onClick={() => handleDeleteUser(user._id)}
                          title={currentUser && user._id === currentUser._id ? "You cannot delete yourself" : "Delete User"}
                          disabled={currentUser && user._id === currentUser._id}
                          style={{
                            ...deleteBtn,
                            ...(currentUser && user._id === currentUser._id ? { opacity: 0.5, cursor: 'not-allowed' } : {})
                          }}
                          onMouseEnter={e => { if (!(currentUser && user._id === currentUser._id)) { e.currentTarget.style.background = 'rgba(170,51,51,0.22)'; e.currentTarget.style.transform = 'translateY(-1px)'; } }}
                          onMouseLeave={e => { if (!(currentUser && user._id === currentUser._id)) { e.currentTarget.style.background = 'rgba(170,51,51,0.12)'; e.currentTarget.style.transform = 'none'; } }}
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && (
                    <tr><td colSpan="4" style={{ padding: '3rem', textAlign: 'center', color: 'var(--clr-text-dark2)', fontFamily: 'var(--font-head)', fontStyle: 'italic', fontSize: '1.1rem' }}>No users found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                <colgroup>
                  <col style={{ width: '32%' }} />
                  <col style={{ width: '25%' }} />
                  <col style={{ width: '18%' }} />
                  <col style={{ width: '25%' }} />
                </colgroup>
                <thead>
                  <tr>
                    <th style={thStyle}>Vehicle Details</th>
                    <th style={thStyle}>Partner Information</th>
                    <th style={thStyle}>Status</th>
                    <th style={{ ...thStyle, textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredVehicles.map(vehicle => (
                    <tr key={vehicle._id} style={{ transition: 'background 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(196,164,132,0.03)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <td style={tdStyle}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
                          <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'rgba(196,164,132,0.08)', border: '1px solid rgba(196,164,132,0.15)', overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {vehicle.images?.vehiclePhoto
                              ? <img src={`http://localhost:5000${vehicle.images.vehiclePhoto}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                              : <Car size={20} style={{ color: 'var(--clr-gold)', opacity: 0.5 }} />}
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <p style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--clr-cream)', marginBottom: '0.15rem' }}>{vehicle.brand} {vehicle.model}</p>
                            <p style={{ fontSize: '0.72rem', color: 'var(--clr-gold)', fontFamily: 'monospace', letterSpacing: '0.06em' }}>{vehicle.vehicleNumber}</p>
                          </div>
                        </div>
                      </td>
                      <td style={tdStyle}>
                        <p style={{ fontWeight: 500, fontSize: '0.875rem', color: 'var(--clr-cream)', marginBottom: '0.15rem' }}>{vehicle.userId?.name || 'Unknown'}</p>
                        <p style={{ fontSize: '0.78rem', color: 'var(--clr-text-dark2)' }}>{vehicle.userId?.email || 'N/A'}</p>
                      </td>
                      <td style={tdStyle}>
                        <span style={{
                          display: 'inline-flex', padding: '0.25rem 0.875rem', borderRadius: '999px',
                          fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', fontFamily: 'var(--font-body)',
                          ...(vehicle.status === 'approved'
                            ? { background: 'rgba(46,125,107,0.15)', color: '#4caf93', border: '1px solid rgba(46,125,107,0.25)' }
                            : vehicle.status === 'pending'
                            ? { background: 'rgba(184,134,11,0.15)', color: '#d4a017', border: '1px solid rgba(184,134,11,0.25)' }
                            : { background: 'rgba(170,51,51,0.15)', color: '#e07070', border: '1px solid rgba(170,51,51,0.25)' }),
                        }}>
                          {vehicle.status}
                        </span>
                      </td>
                      <td style={{ ...tdStyle, textAlign: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                          {vehicle.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleVehicleStatus(vehicle._id, 'approved')}
                                title="Approve"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.4rem 0.875rem', background: 'rgba(46,125,107,0.12)', color: '#4caf93', border: '1px solid rgba(46,125,107,0.25)', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.18s', fontFamily: 'var(--font-body)', whiteSpace: 'nowrap' }}
                                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(46,125,107,0.22)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(46,125,107,0.12)'; e.currentTarget.style.transform = 'none'; }}
                              >
                                <CheckCircle size={12} /> Approve
                              </button>
                              <button
                                onClick={() => handleVehicleStatus(vehicle._id, 'rejected')}
                                title="Reject"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.4rem 0.875rem', background: 'rgba(184,134,11,0.12)', color: '#d4a017', border: '1px solid rgba(184,134,11,0.25)', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.18s', fontFamily: 'var(--font-body)', whiteSpace: 'nowrap' }}
                                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(184,134,11,0.22)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(184,134,11,0.12)'; e.currentTarget.style.transform = 'none'; }}
                              >
                                <XCircle size={12} /> Reject
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => handleDeleteVehicle(vehicle._id)}
                            title="Delete Vehicle"
                            style={deleteBtn}
                            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(170,51,51,0.22)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(170,51,51,0.12)'; e.currentTarget.style.transform = 'none'; }}
                          >
                            <Trash2 size={13} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredVehicles.length === 0 && (
                    <tr><td colSpan="4" style={{ padding: '3rem', textAlign: 'center', color: 'var(--clr-text-dark2)', fontFamily: 'var(--font-head)', fontStyle: 'italic', fontSize: '1.1rem' }}>No vehicles found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
