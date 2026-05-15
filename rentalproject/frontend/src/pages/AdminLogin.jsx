import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Shield, Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await login(email, password);
      
      // Strict check: only allow if user is an admin
      if (res.user && res.user.role === 'admin') {
        toast.success('Admin authentication successful!');
        navigate('/admin');
      } else {
        toast.error('Access Denied: You do not have administrative privileges.');
        // Log them out immediately to prevent them from being logged in as a normal user on the admin portal
        logout();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page fade-in min-h-screen flex items-center justify-center bg-dark">
      <div className="absolute top-8 left-8">
        <Link to="/login" className="flex items-center gap-2 text-muted hover:text-white transition-colors">
          <ArrowLeft size={20} /> Back to User Login
        </Link>
      </div>

      <div className="glass-card w-full max-w-md p-10 border-primary/20 shadow-2xl shadow-primary/10 relative overflow-hidden">
        {/* Animated Background Element */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 blur-3xl rounded-full"></div>
        
        <div className="text-center mb-10 relative">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary/10 text-primary mb-6 shadow-glow border border-primary/20 animate-pulse-glow">
            <Shield size={40} />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Admin Portal</h1>
          <p className="text-muted">Secure access for system administrators</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 relative">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-muted ml-1">Admin ID / Email</label>
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted group-focus-within:text-primary transition-colors">
                <Shield size={18} />
              </div>
              <input 
                type="email" 
                placeholder="admin@rentride.com" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                className="input pl-12 w-full bg-surface/50 border-muted/10 group-focus-within:border-primary/50" 
                required 
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-muted ml-1">Password</label>
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted group-focus-within:text-primary transition-colors">
                <Lock size={18} />
              </div>
              <input 
                type={showPassword ? "text" : "password"} 
                placeholder="••••••••" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                className="input pl-12 pr-12 w-full bg-surface/50 border-muted/10 group-focus-within:border-primary/50" 
                required 
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="btn btn--primary btn--full py-4 text-lg font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            {loading ? (
              <span className="flex items-center gap-2 justify-center">
                Authenticating...
              </span>
            ) : (
              <span className="flex items-center gap-2 justify-center">
                Access Dashboard <Shield size={18} className="group-hover:scale-110 transition-transform" />
              </span>
            )}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-xs text-muted/50 uppercase tracking-widest font-bold">
            Authorized Personnel Only
          </p>
        </div>
      </div>
    </div>
  );
}
