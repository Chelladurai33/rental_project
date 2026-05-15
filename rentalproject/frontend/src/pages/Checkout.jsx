import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CreditCard, Smartphone, Building2, Banknote,
  CheckCircle, Lock, Calendar, Car, ChevronRight,
  Shield, ArrowLeft, Loader2
} from 'lucide-react';
import toast from 'react-hot-toast';

/* ── payment methods ── */
const METHODS = [
  {
    key: 'card',
    label: 'Credit / Debit Card',
    icon: <CreditCard size={22} />,
    desc: 'Visa, Mastercard, RuPay',
  },
  {
    key: 'upi',
    label: 'UPI',
    icon: <Smartphone size={22} />,
    desc: 'GPay, PhonePe, Paytm & more',
  },
  {
    key: 'netbanking',
    label: 'Net Banking',
    icon: <Building2 size={22} />,
    desc: 'All major Indian banks',
  },
  {
    key: 'cash',
    label: 'Pay at Pickup',
    icon: <Banknote size={22} />,
    desc: 'Pay in cash when you collect',
  },
];

const BANKS = [
  'State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank',
  'Kotak Mahindra Bank', 'Punjab National Bank', 'Bank of Baroda',
  'Canara Bank', 'Union Bank of India', 'IndusInd Bank',
];

/* ── tiny helpers ── */
const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
const days = (s, e) => Math.max(1, Math.ceil((new Date(e) - new Date(s)) / 86400000));

export default function Checkout() {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [method, setMethod] = useState('card');
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  /* card fields */
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' });
  /* upi */
  const [upiId, setUpiId] = useState('');
  /* net banking */
  const [bank, setBank] = useState('');

  useEffect(() => {
    axios
      .get(`http://localhost:5000/api/bookings/${bookingId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      })
      .then((res) => setBooking(res.data))
      .catch(() => toast.error('Could not load booking'))
      .finally(() => setLoading(false));
  }, [bookingId]);

  /* ── format helpers ── */
  const fmtCard = (v) =>
    v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
  const fmtExpiry = (v) => {
    const d = v.replace(/\D/g, '').slice(0, 4);
    return d.length >= 3 ? d.slice(0, 2) + '/' + d.slice(2) : d;
  };

  /* ── validation ── */
  const validateAndPay = () => {
    if (method === 'card') {
      if (card.number.replace(/\s/g, '').length < 16) return toast.error('Enter a valid 16-digit card number');
      if (card.expiry.length < 5) return toast.error('Enter a valid expiry date');
      if (card.cvv.length < 3) return toast.error('Enter a valid CVV');
      if (!card.name.trim()) return toast.error('Enter cardholder name');
    }
    if (method === 'upi') {
      if (!upiId.includes('@')) return toast.error('Enter a valid UPI ID (e.g. name@bank)');
    }
    if (method === 'netbanking') {
      if (!bank) return toast.error('Please select a bank');
    }
    handlePay();
  };

  const handlePay = async () => {
    setProcessing(true);
    try {
      await axios.post(
        `http://localhost:5000/api/bookings/${bookingId}/confirm`,
        { paymentMethod: method },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      setSuccess(true);
      /* confetti-like burst via CSS class */
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed, please try again');
    } finally {
      setProcessing(false);
    }
  };

  /* ── loading ── */
  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#040e0c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Navbar />
        <div style={{ textAlign: 'center' }}>
          <div className="loading-spinner loading-spinner--large" style={{ margin: '0 auto 1rem' }} />
          <p style={{ color: 'var(--clr-text-dark2)', fontFamily: 'var(--font-head)', fontStyle: 'italic' }}>
            Loading your booking…
          </p>
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div style={{ minHeight: '100vh', background: '#040e0c', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '1.5rem' }}>
        <Navbar />
        <p style={{ color: 'var(--clr-cream)', fontFamily: 'var(--font-head)', fontStyle: 'italic', fontSize: '1.5rem' }}>
          Booking not found
        </p>
        <button onClick={() => navigate('/')} className="btn btn--primary">Go Home</button>
      </div>
    );
  }

  const numDays = days(booking.startDate, booking.endDate);

  /* ── success screen ── */
  if (success) {
    return (
      <div style={{ minHeight: '100vh', background: '#040e0c' }}>
        <Navbar />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '90vh', padding: '2rem' }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{
              textAlign: 'center', maxWidth: '480px', width: '100%',
              background: 'rgba(10,33,29,0.9)', backdropFilter: 'blur(24px)',
              border: '1px solid rgba(196,164,132,0.2)', borderRadius: '24px',
              padding: '3rem 2.5rem',
            }}
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 220, delay: 0.15 }}
              style={{ marginBottom: '1.5rem' }}
            >
              <CheckCircle size={72} style={{ color: '#4caf93', margin: '0 auto' }} />
            </motion.div>

            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.65rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--clr-gold)', marginBottom: '0.75rem' }}>
              Payment Confirmed
            </p>
            <h1 style={{ fontFamily: 'var(--font-head)', fontStyle: 'italic', fontSize: '2.2rem', color: 'var(--clr-cream)', marginBottom: '0.5rem' }}>
              Booking Confirmed!
            </h1>
            <p style={{ color: 'var(--clr-text-dark2)', fontSize: '0.9rem', marginBottom: '2rem', lineHeight: 1.6 }}>
              Your {booking.vehicle?.brand} {booking.vehicle?.model} is reserved.
              Have a great ride! 🎉
            </p>

            <div style={{
              background: 'rgba(196,164,132,0.06)', border: '1px solid rgba(196,164,132,0.15)',
              borderRadius: '14px', padding: '1.25rem 1.5rem', marginBottom: '2rem', textAlign: 'left'
            }}>
              <Row label="Vehicle" value={`${booking.vehicle?.brand} ${booking.vehicle?.model}`} />
              <Row label="Duration" value={`${fmt(booking.startDate)} → ${fmt(booking.endDate)} (${numDays} day${numDays !== 1 ? 's' : ''})`} />
              <Row label="Amount Paid" value={`₹${booking.totalPrice?.toLocaleString()}`} gold />
              <Row label="Payment Method" value={METHODS.find(m => m.key === method)?.label} last />
            </div>

            <button onClick={() => navigate('/')} className="btn btn--primary btn--full" style={{ padding: '0.9rem', fontSize: '0.85rem' }}>
              Back to Home
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  /* ── main checkout ── */
  return (
    <div style={{ minHeight: '100vh', background: '#040e0c', paddingBottom: '4rem' }}>
      <Navbar />

      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '5rem 1.5rem 2rem' }}>
        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--clr-text-dark2)', fontSize: '0.85rem', marginBottom: '2rem', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-body)' }}
        >
          <ArrowLeft size={16} /> Back
        </button>

        {/* Header */}
        <div style={{ marginBottom: '2.5rem' }}>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.65rem', fontWeight: 500, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--clr-gold)', marginBottom: '0.625rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ display: 'inline-block', width: '28px', height: '1px', background: 'var(--clr-gold)', opacity: 0.5 }} />
            Secure Checkout
          </p>
          <h1 style={{ fontFamily: 'var(--font-head)', fontStyle: 'italic', fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', color: 'var(--clr-cream)', marginBottom: '0.25rem' }}>
            Complete Your Booking
          </h1>
          <p style={{ color: 'var(--clr-text-dark2)', fontSize: '0.875rem' }}>
            Choose a payment method and confirm your reservation
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '1.75rem', alignItems: 'start' }}>

          {/* ── LEFT: Payment methods ── */}
          <div>
            {/* Method selector */}
            <div style={{ marginBottom: '1.5rem' }}>
              <p style={{ fontSize: '0.65rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--clr-text-dark3)', marginBottom: '0.875rem', fontFamily: 'var(--font-body)' }}>
                Payment Method
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                {METHODS.map((m) => (
                  <button
                    key={m.key}
                    onClick={() => setMethod(m.key)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '1rem',
                      padding: '1rem 1.25rem',
                      borderRadius: '14px',
                      border: method === m.key ? '1.5px solid var(--clr-gold)' : '1px solid rgba(196,164,132,0.15)',
                      background: method === m.key ? 'rgba(196,164,132,0.1)' : 'rgba(196,164,132,0.03)',
                      cursor: 'pointer', fontFamily: 'var(--font-body)', textAlign: 'left',
                      transition: 'all 0.18s ease', width: '100%',
                    }}
                  >
                    <div style={{
                      width: '44px', height: '44px', borderRadius: '12px', flexShrink: 0,
                      background: method === m.key ? 'rgba(196,164,132,0.15)' : 'rgba(196,164,132,0.06)',
                      border: method === m.key ? '1px solid rgba(196,164,132,0.3)' : '1px solid rgba(196,164,132,0.1)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: method === m.key ? 'var(--clr-gold)' : 'var(--clr-text-dark2)',
                    }}>
                      {m.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: 600, fontSize: '0.9rem', color: method === m.key ? 'var(--clr-gold-light)' : 'var(--clr-cream)', marginBottom: '0.15rem' }}>
                        {m.label}
                      </p>
                      <p style={{ fontSize: '0.72rem', color: 'var(--clr-text-dark3)' }}>{m.desc}</p>
                    </div>
                    {method === m.key && (
                      <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: 'var(--clr-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <CheckCircle size={12} style={{ color: '#040e0c' }} />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* ── Dynamic form per method ── */}
            <AnimatePresence mode="wait">
              <motion.div
                key={method}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                style={{
                  background: 'rgba(10,33,29,0.85)', backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(196,164,132,0.15)', borderRadius: '18px',
                  padding: '1.75rem',
                }}
              >
                {method === 'card' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <Label>Card Number</Label>
                    <Input
                      id="card-number"
                      placeholder="1234 5678 9012 3456"
                      value={card.number}
                      onChange={(e) => setCard({ ...card, number: fmtCard(e.target.value) })}
                      maxLength={19}
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
                      <div>
                        <Label>Expiry Date</Label>
                        <Input
                          id="card-expiry"
                          placeholder="MM/YY"
                          value={card.expiry}
                          onChange={(e) => setCard({ ...card, expiry: fmtExpiry(e.target.value) })}
                          maxLength={5}
                        />
                      </div>
                      <div>
                        <Label>CVV</Label>
                        <Input
                          id="card-cvv"
                          placeholder="•••"
                          type="password"
                          value={card.cvv}
                          onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                          maxLength={4}
                        />
                      </div>
                    </div>
                    <Label>Cardholder Name</Label>
                    <Input
                      id="card-name"
                      placeholder="Name on card"
                      value={card.name}
                      onChange={(e) => setCard({ ...card, name: e.target.value })}
                    />
                    <p style={{ fontSize: '0.72rem', color: 'var(--clr-text-dark3)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Lock size={12} /> Your card details are encrypted and secure
                    </p>
                  </div>
                )}

                {method === 'upi' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <Label>UPI ID</Label>
                    <Input
                      id="upi-id"
                      placeholder="yourname@bank"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                    />
                    <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap' }}>
                      {['@okaxis', '@oksbi', '@ybl', '@paytm'].map((s) => (
                        <button
                          key={s}
                          onClick={() => setUpiId((prev) => prev.split('@')[0] + s)}
                          style={{
                            padding: '0.35rem 0.75rem', borderRadius: '999px', fontSize: '0.72rem',
                            border: '1px solid rgba(196,164,132,0.2)', background: 'rgba(196,164,132,0.06)',
                            color: 'var(--clr-text-dark2)', cursor: 'pointer', fontFamily: 'var(--font-body)',
                          }}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                    <p style={{ fontSize: '0.72rem', color: 'var(--clr-text-dark3)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Lock size={12} /> A payment request will be sent to your UPI app
                    </p>
                  </div>
                )}

                {method === 'netbanking' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <Label>Select Your Bank</Label>
                    <select
                      id="bank-select"
                      value={bank}
                      onChange={(e) => setBank(e.target.value)}
                      style={{
                        width: '100%', padding: '0.875rem 1.1rem',
                        background: 'rgba(196,164,132,0.06)', border: '1px solid rgba(196,164,132,0.18)',
                        borderRadius: 'var(--r-pill)', color: bank ? 'var(--clr-cream)' : 'var(--clr-text-dark3)',
                        fontSize: '0.9rem', fontFamily: 'var(--font-body)', outline: 'none',
                      }}
                    >
                      <option value="">— Select bank —</option>
                      {BANKS.map((b) => (
                        <option key={b} value={b} style={{ background: '#0a211d' }}>{b}</option>
                      ))}
                    </select>
                    <p style={{ fontSize: '0.72rem', color: 'var(--clr-text-dark3)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Lock size={12} /> You'll be redirected to your bank's secure page
                    </p>
                  </div>
                )}

                {method === 'cash' && (
                  <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                    <Banknote size={48} style={{ color: 'var(--clr-gold)', margin: '0 auto 1rem' }} />
                    <h3 style={{ fontFamily: 'var(--font-head)', fontStyle: 'italic', fontSize: '1.3rem', color: 'var(--clr-cream)', marginBottom: '0.5rem' }}>
                      Pay at Pickup
                    </h3>
                    <p style={{ color: 'var(--clr-text-dark2)', fontSize: '0.875rem', lineHeight: 1.6 }}>
                      No payment is needed right now. Please carry the full amount of{' '}
                      <strong style={{ color: 'var(--clr-gold)' }}>₹{booking.totalPrice?.toLocaleString()}</strong>{' '}
                      in cash when you collect the vehicle.
                    </p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* ── RIGHT: Summary + Pay button ── */}
          <div style={{ position: 'sticky', top: '6rem' }}>
            <div style={{
              background: 'rgba(10,33,29,0.9)', backdropFilter: 'blur(24px)',
              border: '1px solid rgba(196,164,132,0.18)', borderRadius: '20px',
              padding: '1.75rem',
            }}>
              <p style={{ fontSize: '0.65rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--clr-text-dark3)', marginBottom: '1.25rem', fontFamily: 'var(--font-body)' }}>
                Booking Summary
              </p>

              {/* Vehicle info */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(196,164,132,0.08)', border: '1px solid rgba(196,164,132,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Car size={22} style={{ color: 'var(--clr-gold)' }} />
                </div>
                <div>
                  <p style={{ fontFamily: 'var(--font-head)', fontStyle: 'italic', fontSize: '1rem', color: 'var(--clr-cream)', marginBottom: '0.1rem' }}>
                    {booking.vehicle?.brand} {booking.vehicle?.model}
                  </p>
                  <p style={{ fontSize: '0.72rem', color: 'var(--clr-gold)', fontFamily: 'monospace', letterSpacing: '0.06em' }}>
                    {booking.vehicle?.vehicleNumber}
                  </p>
                </div>
              </div>

              <div style={{ height: '1px', background: 'rgba(196,164,132,0.1)', marginBottom: '1.25rem' }} />

              {/* Dates */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem', marginBottom: '1rem' }}>
                <Calendar size={15} style={{ color: 'var(--clr-gold)', marginTop: '2px', flexShrink: 0 }} />
                <div>
                  <p style={{ fontSize: '0.72rem', color: 'var(--clr-text-dark3)', marginBottom: '0.2rem' }}>Rental Period</p>
                  <p style={{ fontSize: '0.83rem', color: 'var(--clr-cream)' }}>
                    {fmt(booking.startDate)} → {fmt(booking.endDate)}
                  </p>
                  <p style={{ fontSize: '0.72rem', color: 'var(--clr-text-dark3)', marginTop: '0.15rem' }}>
                    {numDays} day{numDays !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>

              <div style={{ height: '1px', background: 'rgba(196,164,132,0.1)', marginBottom: '1.25rem' }} />

              {/* Price breakdown */}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.83rem', color: 'var(--clr-text-dark2)', marginBottom: '0.5rem' }}>
                <span>₹{booking.vehicle?.pricePerDay} × {numDays} day{numDays !== 1 ? 's' : ''}</span>
                <span>₹{booking.totalPrice?.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.83rem', color: 'var(--clr-text-dark2)', marginBottom: '1.25rem' }}>
                <span>Insurance & Taxes</span>
                <span style={{ color: '#4caf93' }}>Included</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', fontWeight: 600, color: 'var(--clr-cream)' }}>Total</span>
                <span style={{ fontFamily: 'var(--font-head)', fontStyle: 'italic', fontSize: '1.8rem', color: 'var(--clr-gold)' }}>
                  ₹{booking.totalPrice?.toLocaleString()}
                </span>
              </div>

              {/* Pay button */}
              <button
                onClick={validateAndPay}
                disabled={processing}
                style={{
                  width: '100%', padding: '1rem',
                  borderRadius: 'var(--r-pill)',
                  background: processing ? 'rgba(196,164,132,0.3)' : 'var(--clr-gold)',
                  border: 'none', cursor: processing ? 'not-allowed' : 'pointer',
                  color: '#040e0c', fontFamily: 'var(--font-body)',
                  fontWeight: 700, fontSize: '0.9rem', letterSpacing: '0.06em', textTransform: 'uppercase',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                  transition: 'all 0.2s ease',
                }}
              >
                {processing ? (
                  <><Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> Processing…</>
                ) : (
                  <>{method === 'cash' ? <Banknote size={17} /> : <Lock size={17} />}
                    {method === 'cash' ? 'Confirm Reservation' : `Pay ₹${booking.totalPrice?.toLocaleString()}`}
                    <ChevronRight size={16} />
                  </>
                )}
              </button>

              {/* Security badges */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginTop: '1rem' }}>
                <Shield size={14} style={{ color: 'var(--clr-text-dark3)' }} />
                <p style={{ fontSize: '0.68rem', color: 'var(--clr-text-dark3)' }}>256-bit SSL encrypted · Secure payment</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

/* ── tiny sub-components ── */
function Label({ children }) {
  return (
    <p style={{ fontSize: '0.68rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--clr-text-dark3)', marginBottom: '0.3rem', fontFamily: 'var(--font-body)' }}>
      {children}
    </p>
  );
}

function Input({ id, placeholder, value, onChange, type = 'text', maxLength }) {
  return (
    <input
      id={id}
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      maxLength={maxLength}
      style={{
        width: '100%', padding: '0.875rem 1.1rem',
        background: 'rgba(196,164,132,0.06)', border: '1px solid rgba(196,164,132,0.18)',
        borderRadius: 'var(--r-pill)', color: 'var(--clr-cream)',
        fontSize: '0.9rem', fontFamily: 'var(--font-body)', outline: 'none',
        boxSizing: 'border-box',
      }}
    />
  );
}

function Row({ label, value, gold, last }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', paddingBottom: last ? 0 : '0.625rem', marginBottom: last ? 0 : '0.625rem', borderBottom: last ? 'none' : '1px solid rgba(196,164,132,0.08)' }}>
      <span style={{ fontSize: '0.75rem', color: 'var(--clr-text-dark3)' }}>{label}</span>
      <span style={{ fontSize: '0.82rem', color: gold ? 'var(--clr-gold)' : 'var(--clr-cream)', fontWeight: gold ? 700 : 500, textAlign: 'right', maxWidth: '60%' }}>{value}</span>
    </div>
  );
}