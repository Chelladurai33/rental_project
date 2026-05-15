import React, { useContext, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { User, Briefcase, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const Register = () => {
  const navigate = useNavigate();
  const { register } = useContext(AuthContext);
  const [formData, setFormData] = useState({ fullName:'', email:'', password:'', phone:'', role:'user' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const handleRoleChange = (role) => setFormData({ ...formData, role });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const response = await register({ name:formData.fullName, email:formData.email, password:formData.password, phone:formData.phone, role:formData.role });
      localStorage.setItem('userRole', formData.role);
      localStorage.setItem('userId', response.user?.id || response.user?._id);
      toast.success('Account created successfully!');
      if (formData.role === 'part-time') window.location.href = '/vehicle-registration';
      else window.location.href = '/';
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
      toast.error(err.response?.data?.message || 'Registration failed');
      setLoading(false);
    }
  };

  const inputStyle = {
    width:'100%', padding:'0.875rem 1.25rem',
    background:'rgba(196,164,132,0.06)',
    border:'1px solid rgba(196,164,132,0.18)',
    borderRadius:'var(--r-pill)',
    color:'var(--clr-text-dark)',
    fontSize:'0.9rem', fontFamily:'var(--font-body)',
    outline:'none', transition:'all 0.18s ease',
  };

  return (
    <div className="auth-page fade-in">
      <motion.div initial={{ opacity:0, scale:0.96 }} animate={{ opacity:1, scale:1 }} className="auth-page__card">
        {/* Header */}
        <div className="auth-page__header">
          <p style={{ fontFamily:'var(--font-body)', fontSize:'0.65rem', fontWeight:500, letterSpacing:'0.2em', textTransform:'uppercase', color:'var(--clr-gold)', marginBottom:'1rem', display:'flex', alignItems:'center', justifyContent:'center', gap:'0.75rem' }}>
            <span style={{ display:'inline-block', width:'28px', height:'1px', background:'var(--clr-gold)', opacity:0.6 }} />
            Join RentRide
            <span style={{ display:'inline-block', width:'28px', height:'1px', background:'var(--clr-gold)', opacity:0.6 }} />
          </p>
          <h1 style={{ fontFamily:'var(--font-head)', fontSize:'2.25rem', fontWeight:400, fontStyle:'italic', letterSpacing:'0.01em', marginBottom:'0.5rem' }}>
            Create your account
          </h1>
          <p style={{ color:'var(--clr-text-dark2)', fontSize:'0.87rem', letterSpacing:'0.04em' }}>
            Start your premium rental experience today
          </p>
        </div>

        {error && (
          <div style={{ marginBottom:'1.25rem', padding:'0.875rem 1.1rem', background:'rgba(170,51,51,0.1)', border:'1px solid rgba(170,51,51,0.25)', borderRadius:'var(--r-lg)', color:'#e07070', fontSize:'0.85rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'0.875rem' }}>
          {[
            { name:'fullName', placeholder:'Full name', type:'text', id:'reg-name' },
            { name:'email', placeholder:'Email address', type:'email', id:'reg-email' },
            { name:'password', placeholder:'Password', type:'password', id:'reg-password' },
            { name:'phone', placeholder:'Phone number', type:'tel', id:'reg-phone' },
          ].map(f => (
            <input
              key={f.name}
              type={f.type}
              name={f.name}
              id={f.id}
              placeholder={f.placeholder}
              value={formData[f.name]}
              onChange={handleChange}
              className="auth-page__input"
              required
            />
          ))}

          {/* Role selector */}
          <div style={{ marginTop:'0.25rem' }}>
            <p style={{ fontSize:'0.65rem', fontWeight:500, color:'var(--clr-text-dark3)', textTransform:'uppercase', letterSpacing:'0.12em', marginBottom:'0.75rem' }}>Register as</p>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem' }}>
              {[
                { key:'user', label:'User', desc:'I want to rent a vehicle', icon:<User size={18}/> },
                { key:'part-time', label:'Renter', desc:'I want to rent out my vehicle', icon:<Briefcase size={18}/> },
              ].map(r => (
                <button
                  key={r.key}
                  type="button"
                  onClick={() => handleRoleChange(r.key)}
                  style={{
                    padding:'1rem 0.75rem', borderRadius:'var(--r-lg)',
                    border: formData.role === r.key ? '1px solid var(--clr-gold)' : '1px solid rgba(196,164,132,0.15)',
                    background: formData.role === r.key ? 'rgba(196,164,132,0.12)' : 'rgba(196,164,132,0.04)',
                    color: formData.role === r.key ? 'var(--clr-gold-light)' : 'var(--clr-text-dark2)',
                    display:'flex', flexDirection:'column', alignItems:'center', gap:'0.5rem',
                    transition:'all 0.2s', cursor:'pointer', fontFamily:'var(--font-body)', textAlign:'center',
                  }}
                >
                  {r.icon}
                  <span style={{ fontWeight:600, fontSize:'0.82rem', letterSpacing:'0.05em', textTransform:'uppercase' }}>{r.label}</span>
                  <span style={{ fontSize:'0.7rem', opacity:0.65, lineHeight:1.4 }}>{r.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn--primary btn--full" id="reg-submit" style={{ marginTop:'0.5rem', padding:'0.9rem', fontSize:'0.78rem' }}>
            {loading ? 'Creating account...' : <><span>Create Account</span><ArrowRight size={14}/></>}
          </button>
        </form>

        <div className="auth-page__footer">
          <p>Already have an account? <Link to="/login" className="auth-page__link">Sign in</Link></p>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;