import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { motion } from 'framer-motion';
import {
  Car, IndianRupee, Activity, Clock, User,
  Phone, Mail, Calendar, MapPin, ChevronDown, Search, X
} from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_STYLES = {
  pending:   { bg: 'rgba(184,134,11,0.12)',  color: '#d4a017', border: 'rgba(184,134,11,0.25)',  label: '⏳ Pending'   },
  confirmed: { bg: 'rgba(46,125,107,0.12)',  color: '#4caf93', border: 'rgba(46,125,107,0.25)',  label: '✓ Confirmed'  },
  completed: { bg: 'rgba(46,125,107,0.12)',  color: '#4caf93', border: 'rgba(46,125,107,0.25)',  label: '✓ Completed'  },
  cancelled: { bg: 'rgba(170,51,51,0.10)',   color: '#e07070', border: 'rgba(170,51,51,0.20)',   label: '✕ Cancelled'  },
};

export default function WorkerDashboard() {
  const { user } = useContext(AuthContext);
  const [data, setData]         = useState({ bookings: [], vehicles: [], stats: {} });
  const [loading, setLoading]   = useState(true);
  const [activeVehicle, setActiveVehicle] = useState('all');
  const [statusFilter, setStatusFilter]   = useState('all');
  const [search, setSearch]               = useState('');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const { data: res } = await axios.get('http://localhost:5000/api/bookings/my-vehicles');
      setData(res);
    } catch {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  /* ── Filtered bookings ── */
  const filtered = data.bookings.filter(b => {
    const matchVehicle = activeVehicle === 'all' || b.vehicle?._id === activeVehicle;
    const matchStatus  = statusFilter === 'all'  || b.status === statusFilter;
    const q = search.toLowerCase();
    const matchSearch  = !q ||
      b.user?.name?.toLowerCase().includes(q) ||
      b.user?.email?.toLowerCase().includes(q) ||
      b.vehicle?.brand?.toLowerCase().includes(q) ||
      b.vehicle?.model?.toLowerCase().includes(q);
    return matchVehicle && matchStatus && matchSearch;
  });

  /* ── Stats ── */
  const stats = data.stats || {};

  /* ── Helpers ── */
  const days = (start, end) => {
    const diff = new Date(end) - new Date(start);
    return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  };
  const fmt = (date) => new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  /* ── Styles ── */
  const card = { background: 'rgba(10,33,29,0.85)', backdropFilter: 'blur(20px)', border: '1px solid rgba(196,164,132,0.15)', borderRadius: '20px' };
  const label = { fontSize: '0.65rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--clr-text-dark3)', marginBottom: '0.4rem', fontFamily: 'var(--font-body)' };
  const selectStyle = { background: 'rgba(196,164,132,0.06)', border: '1px solid rgba(196,164,132,0.18)', borderRadius: '999px', color: 'var(--clr-cream)', padding: '0.55rem 1rem', fontSize: '0.82rem', fontFamily: 'var(--font-body)', outline: 'none', cursor: 'pointer' };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#040e0c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Navbar />
        <div style={{ textAlign: 'center' }}>
          <div className="loading-spinner loading-spinner--large" style={{ margin: '0 auto 1rem' }} />
          <p style={{ color: 'var(--clr-text-dark2)', fontFamily: 'var(--font-head)', fontStyle: 'italic' }}>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#040e0c', paddingBottom: '4rem' }}>
      <Navbar />
      <div className="container py-12 fade-in">

        {/* ── Header ── */}
        <div style={{ marginBottom: '2.5rem' }}>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.65rem', fontWeight: 500, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--clr-gold)', marginBottom: '0.625rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ display: 'inline-block', width: '28px', height: '1px', background: 'var(--clr-gold)', opacity: 0.5 }} />
            Renter Dashboard
          </p>
          <h1 style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 400, fontStyle: 'italic', color: 'var(--clr-cream)', marginBottom: '0.25rem' }}>
            Welcome, {user?.name?.split(' ')[0]}
          </h1>
          <p style={{ color: 'var(--clr-text-dark2)', fontSize: '0.875rem', letterSpacing: '0.04em' }}>
            Track all rides, earnings and activity for your vehicles
          </p>
        </div>

        {/* ── Stats Cards ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          {[
            { icon: <Activity size={22} />, label: 'Total Rides',       value: stats.totalRides    ?? 0, color: 'var(--clr-gold)'  },
            { icon: <IndianRupee size={22} />, label: 'Total Earnings',  value: `₹${(stats.totalEarnings ?? 0).toLocaleString()}`, color: '#4caf93' },
            { icon: <Car size={22} />,        label: 'Active Rides',     value: stats.activeRides   ?? 0, color: 'var(--clr-gold-light)'  },
            { icon: <Clock size={22} />,      label: 'Pending Requests', value: stats.pendingRides  ?? 0, color: '#d4a017' },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              style={{ ...card, padding: '1.5rem' }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: `${s.color}18`, border: `1px solid ${s.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: s.color }}>
                  {s.icon}
                </div>
              </div>
              <div style={{ fontFamily: 'var(--font-head)', fontSize: '1.9rem', fontWeight: 600, color: s.color, lineHeight: 1, marginBottom: '0.375rem' }}>{s.value}</div>
              <div style={{ ...label, marginBottom: 0 }}>{s.label}</div>
            </motion.div>
          ))}
        </div>

        {/* ── My Vehicles ── */}
        {data.vehicles.length > 0 && (
          <div style={{ marginBottom: '2rem' }}>
            <h2 style={{ fontFamily: 'var(--font-head)', fontSize: '1.4rem', fontStyle: 'italic', marginBottom: '1rem', color: 'var(--clr-cream)' }}>
              Your Fleet
            </h2>
            <div style={{ display: 'flex', gap: '0.875rem', flexWrap: 'wrap' }}>
              {data.vehicles.map(v => (
                <button
                  key={v._id}
                  onClick={() => setActiveVehicle(activeVehicle === v._id ? 'all' : v._id)}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.625rem',
                    padding: '0.6rem 1.1rem',
                    borderRadius: '999px',
                    border: activeVehicle === v._id ? '1px solid var(--clr-gold)' : '1px solid rgba(196,164,132,0.18)',
                    background: activeVehicle === v._id ? 'rgba(196,164,132,0.12)' : 'rgba(196,164,132,0.04)',
                    color: activeVehicle === v._id ? 'var(--clr-gold)' : 'var(--clr-text-dark2)',
                    fontSize: '0.82rem', fontWeight: 600, fontFamily: 'var(--font-body)',
                    cursor: 'pointer', transition: 'all 0.18s ease',
                    letterSpacing: '0.04em',
                  }}
                >
                  {v.images?.vehiclePhoto
                    ? <img src={`http://localhost:5000${v.images.vehiclePhoto}`} alt="" style={{ width: '24px', height: '24px', borderRadius: '6px', objectFit: 'cover' }} />
                    : <Car size={14} />}
                  {v.brand} {v.model}
                  <span style={{ fontSize: '0.68rem', opacity: 0.6, fontFamily: 'monospace', letterSpacing: '0.06em' }}>{v.vehicleNumber}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Bookings Table ── */}
        <div>
          {/* Table header + filters */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.25rem' }}>
            <h2 style={{ fontFamily: 'var(--font-head)', fontSize: '1.4rem', fontStyle: 'italic', color: 'var(--clr-cream)' }}>
              Ride History
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', fontStyle: 'normal', color: 'var(--clr-gold)', marginLeft: '0.875rem', fontWeight: 500 }}>
                {filtered.length} {filtered.length === 1 ? 'booking' : 'bookings'}
              </span>
            </h2>

            <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap', alignItems: 'center' }}>
              {/* Search */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(196,164,132,0.06)', border: '1px solid rgba(196,164,132,0.18)', borderRadius: '999px', padding: '0.5rem 1rem' }}>
                <Search size={13} style={{ color: 'var(--clr-gold)', flexShrink: 0 }} />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="User name or vehicle..."
                  style={{ background: 'none', border: 'none', outline: 'none', color: 'var(--clr-cream)', fontSize: '0.82rem', fontFamily: 'var(--font-body)', width: '160px' }}
                />
                {search && <button onClick={() => setSearch('')} style={{ color: 'var(--clr-text-dark3)', lineHeight: 0 }}><X size={12} /></button>}
              </div>
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={selectStyle}>
                <option value="all" style={{ background: '#040e0c', color: 'var(--clr-cream)' }}>All Status</option>
                <option value="pending" style={{ background: '#040e0c', color: 'var(--clr-cream)' }}>Pending</option>
                <option value="confirmed" style={{ background: '#040e0c', color: 'var(--clr-cream)' }}>Confirmed</option>
                <option value="completed" style={{ background: '#040e0c', color: 'var(--clr-cream)' }}>Completed</option>
                <option value="cancelled" style={{ background: '#040e0c', color: 'var(--clr-cream)' }}>Cancelled</option>
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div style={{ ...card, padding: '4rem 2rem', textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-head)', fontSize: '2.5rem', color: 'var(--clr-gold)', opacity: 0.3, marginBottom: '1rem' }}>✦</div>
              <h3 style={{ fontFamily: 'var(--font-head)', fontSize: '1.35rem', fontStyle: 'italic', marginBottom: '0.5rem' }}>
                {data.vehicles.length === 0 ? 'No vehicles registered yet' : 'No bookings found'}
              </h3>
              <p style={{ color: 'var(--clr-text-dark2)', fontSize: '0.875rem' }}>
                {data.vehicles.length === 0
                  ? 'Register a vehicle to start receiving bookings.'
                  : 'Try adjusting your filters.'}
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {filtered.map((booking, idx) => {
                const s = STATUS_STYLES[booking.status] || STATUS_STYLES.pending;
                const numDays = days(booking.startDate, booking.endDate);
                return (
                  <motion.div
                    key={booking._id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04 }}
                    style={{ ...card, padding: '1.25rem 1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '1.5rem', alignItems: 'center' }}
                  >
                    {/* User Info */}
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.5rem' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(196,164,132,0.1)', border: '1px solid rgba(196,164,132,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <span style={{ fontFamily: 'var(--font-head)', fontSize: '0.9rem', color: 'var(--clr-gold)', fontStyle: 'italic' }}>
                            {booking.user?.name?.charAt(0)?.toUpperCase() || '?'}
                          </span>
                        </div>
                        <div>
                          <p style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--clr-cream)' }}>{booking.user?.name || 'Unknown User'}</p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--clr-text-dark2)' }}>{booking.user?.email || ''}</p>
                        </div>
                      </div>
                      {booking.user?.phone && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.75rem', color: 'var(--clr-text-dark3)' }}>
                          <Phone size={11} /> {booking.user.phone}
                        </div>
                      )}
                    </div>

                    {/* Vehicle */}
                    <div>
                      <p style={{ ...label }}>Vehicle</p>
                      <p style={{ fontFamily: 'var(--font-head)', fontSize: '1.05rem', fontStyle: 'italic', color: 'var(--clr-cream)', marginBottom: '0.25rem' }}>
                        {booking.vehicle?.brand} {booking.vehicle?.model}
                      </p>
                      <p style={{ fontSize: '0.72rem', color: 'var(--clr-gold)', fontFamily: 'monospace', letterSpacing: '0.06em' }}>
                        {booking.vehicle?.vehicleNumber}
                      </p>
                    </div>

                    {/* Dates + Earnings */}
                    <div>
                      <p style={{ ...label }}>Duration & Earnings</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', marginBottom: '0.375rem' }}>
                        <Calendar size={12} style={{ color: 'var(--clr-gold)', flexShrink: 0 }} />
                        <span style={{ fontSize: '0.8rem', color: 'var(--clr-cream)' }}>
                          {fmt(booking.startDate)} → {fmt(booking.endDate)}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span style={{ fontFamily: 'var(--font-head)', fontSize: '1.25rem', fontStyle: 'italic', color: 'var(--clr-gold)' }}>
                          ₹{(booking.totalPrice || 0).toLocaleString()}
                        </span>
                        <span style={{ fontSize: '0.72rem', color: 'var(--clr-text-dark3)', background: 'rgba(196,164,132,0.07)', border: '1px solid rgba(196,164,132,0.12)', borderRadius: '999px', padding: '0.15rem 0.6rem' }}>
                          {numDays} day{numDays !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>

                    {/* Status */}
                    <div style={{ textAlign: 'right' }}>
                      <span style={{
                        display: 'inline-flex', padding: '0.3rem 0.875rem',
                        borderRadius: '999px',
                        fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.06em',
                        fontFamily: 'var(--font-body)',
                        background: s.bg, color: s.color, border: `1px solid ${s.border}`,
                      }}>
                        {s.label}
                      </span>
                      <p style={{ fontSize: '0.7rem', color: 'var(--clr-text-dark3)', marginTop: '0.375rem' }}>
                        {new Date(booking.createdAt).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}