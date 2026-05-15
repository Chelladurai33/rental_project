import { useContext, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Car, Bike, LogOut, LayoutDashboard, Menu, X, User } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);

  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar fade-in">
      <div className="container navbar__container">

        {/* Logo */}
        <Link to="/" className="navbar__logo">RentRide</Link>

        {/* Mobile toggle */}
        <button className="navbar__mobile-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <div className={`navbar__links ${menuOpen ? 'navbar__links--open' : ''}`}>
          <div style={{ display:'flex', flexDirection:'inherit', gap:'inherit', alignItems:'inherit', width:'100%' }}>

            {/* Nav links */}
            <div style={{ display:'flex', gap:'0.125rem', alignItems:'center', flex:1 }}>
              <Link to="/browse" className={`navbar__link ${isActive('/browse') ? 'navbar__link--active' : ''}`} onClick={() => setMenuOpen(false)}>
                Explore
              </Link>
              <Link to="/cars" className={`navbar__link flex items-center gap-2 ${isActive('/cars') ? 'navbar__link--active' : ''}`} onClick={() => setMenuOpen(false)}>
                <Car size={14} /> Cars
              </Link>
              <Link to="/bikes" className={`navbar__link flex items-center gap-2 ${isActive('/bikes') ? 'navbar__link--active' : ''}`} onClick={() => setMenuOpen(false)}>
                <Bike size={14} /> Bikes
              </Link>
            </div>

            {/* Right side */}
            <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>


              {user ? (
                <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                  {(user.role === 'worker' || user.role === 'part-time') && (
                    <Link to="/dashboard" className="btn btn--secondary" style={{ padding:'0.45rem 1rem', fontSize:'0.72rem' }} onClick={() => setMenuOpen(false)}>
                      <LayoutDashboard size={13} /> Dashboard
                    </Link>
                  )}

                  {/* Avatar */}
                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    title={user.name}
                    style={{
                      display:'inline-flex', alignItems:'center', justifyContent:'center',
                      width:'34px', height:'34px', borderRadius:'50%',
                      border:'1px solid rgba(196,164,132,0.5)',
                      overflow:'hidden',
                      background:'rgba(196,164,132,0.1)',
                      color:'var(--clr-gold)',
                      transition:'border-color 0.2s, box-shadow 0.2s',
                      padding: user.profilePhoto ? '0' : '0.4rem',
                      flexShrink:0,
                    }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--clr-gold)'; e.currentTarget.style.boxShadow = '0 0 12px rgba(196,164,132,0.3)'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(196,164,132,0.5)'; e.currentTarget.style.boxShadow = 'none'; }}
                  >
                    {user.profilePhoto
                      ? <img src={`http://localhost:5000${user.profilePhoto}`} alt="Profile" style={{ width:'100%', height:'100%', objectFit:'cover', borderRadius:'50%' }} />
                      : <User size={15} />}
                  </Link>

                  {/* Logout */}
                  <button
                    onClick={() => { logout(); setMenuOpen(false); }}
                    title="Logout"
                    style={{
                      display:'inline-flex', alignItems:'center', justifyContent:'center',
                      width:'34px', height:'34px', borderRadius:'50%',
                      background:'rgba(170,51,51,0.1)',
                      color:'#e07070',
                      border:'1px solid rgba(170,51,51,0.2)',
                      transition:'all 0.2s',
                      flexShrink:0,
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(170,51,51,0.2)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(170,51,51,0.1)'; e.currentTarget.style.transform = 'none'; }}
                  >
                    <LogOut size={14} />
                  </button>
                </div>
              ) : (
                <Link to="/login" className="btn btn--primary" style={{ padding:'0.5rem 1.5rem', fontSize:'0.72rem' }} onClick={() => setMenuOpen(false)}>
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}