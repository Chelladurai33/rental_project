import { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ArrowRight } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [localLoading, setLocalLoading] = useState(false);
  const { login, user, loading } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'worker' || user.role === 'part-time') navigate('/dashboard');
      else navigate('/browse');
    }
  }, [user, loading, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLocalLoading(true);
    try {
      const res = await login(email, password);
      if (res.user.role === 'admin') navigate('/admin');
      else navigate('/');
    } catch (err) {
      if (err.response?.status === 403) {
        setError('Your account is pending administrative verification.');
      } else {
        setError(err.response?.data?.message || 'Login failed. Check your credentials.');
      }
    } finally {
      setLocalLoading(false);
    }
  };

  return (
    <div className="auth-page fade-in">
      <div className="auth-page__card scale-up">
        {/* Header */}
        <div className="auth-page__header">
          <p style={{ fontFamily:'var(--font-body)', fontSize:'0.65rem', fontWeight:500, letterSpacing:'0.2em', textTransform:'uppercase', color:'var(--clr-gold)', marginBottom:'1rem', display:'flex', alignItems:'center', justifyContent:'center', gap:'0.75rem' }}>
            <span style={{ display:'inline-block', width:'28px', height:'1px', background:'var(--clr-gold)', opacity:0.6 }} />
            Welcome Back
            <span style={{ display:'inline-block', width:'28px', height:'1px', background:'var(--clr-gold)', opacity:0.6 }} />
          </p>
          <h1 style={{ fontFamily:'var(--font-head)', fontSize:'2.25rem', fontWeight:400, fontStyle:'italic', letterSpacing:'0.01em', marginBottom:'0.5rem' }}>
            Sign in to RentRide
          </h1>
          <p style={{ color:'var(--clr-text-dark2)', fontSize:'0.87rem', letterSpacing:'0.04em' }}>
            Continue your premium rental experience
          </p>
        </div>

        {/* Error */}
        {error && (
          <div style={{ marginBottom:'1.25rem', padding:'0.875rem 1.1rem', background:'rgba(170,51,51,0.1)', border:'1px solid rgba(170,51,51,0.25)', borderRadius:'var(--r-lg)', color:'#e07070', fontSize:'0.85rem', display:'flex', alignItems:'center', gap:'0.625rem' }}>
            <span style={{ flexShrink:0, width:'5px', height:'5px', borderRadius:'50%', background:'#e07070', display:'inline-block' }} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'0.875rem' }}>
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={e => { setEmail(e.target.value); setError(null); }}
            className="auth-page__input"
            required
            id="login-email"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => { setPassword(e.target.value); setError(null); }}
            className="auth-page__input"
            required
            id="login-password"
          />
          <button
            type="submit"
            disabled={localLoading}
            className="btn btn--primary btn--full"
            id="login-submit"
            style={{ marginTop:'0.625rem', padding:'0.9rem', fontSize:'0.78rem' }}
          >
            {localLoading ? 'Signing in...' : <><span>Sign In</span> <ArrowRight size={14} /></>}
          </button>
        </form>

        <div className="auth-page__footer">
          <p>
            Don't have an account?{' '}
            <Link to="/register" className="auth-page__link">Create one</Link>
          </p>
          <p style={{ marginTop:'1.25rem', paddingTop:'1.25rem', borderTop:'1px solid rgba(196,164,132,0.08)' }}>
            <Link
              to="/admin/login"
              style={{ color:'var(--clr-text-dark3)', fontSize:'0.78rem', letterSpacing:'0.06em', transition:'color 0.2s' }}
              onMouseEnter={e => e.target.style.color = 'var(--clr-gold)'}
              onMouseLeave={e => e.target.style.color = 'var(--clr-text-dark3)'}
            >
              Admin access →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}