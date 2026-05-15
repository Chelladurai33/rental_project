import { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { User, Mail, Phone, Camera, Check, Calendar, Activity, MapPin, Edit2, History, X } from 'lucide-react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, loading, updateUserDetails } = useContext(AuthContext);
  
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [fetchingBookings, setFetchingBookings] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
      });
      if (user.profilePhoto) {
        setImagePreview(`http://localhost:5000${user.profilePhoto}`);
      }
    }
  }, [user]);

  useEffect(() => {
    const fetchBookings = async () => {
      if (!user) return;
      try {
        const { data } = await axios.get('http://localhost:5000/api/bookings/me');
        setBookings(data);
      } catch (error) {
        console.error("Error fetching bookings", error);
      } finally {
        setFetchingBookings(false);
      }
    };
    fetchBookings();
  }, [user]);

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="text-xl font-semibold text-muted fade-in">Loading Profile...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="text-xl font-semibold text-danger fade-in">Please log in to view your profile.</div>
      </div>
    );
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      setImagePreview(URL.createObjectURL(file));
      setIsEditing(true); // Automatically trigger editing mode to save image
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const data = new FormData();
      data.append('name', formData.name);
      data.append('email', formData.email);
      data.append('phone', formData.phone);
      if (profileImage) {
        data.append('profilePhoto', profileImage);
      }

      await updateUserDetails(data);
      setIsEditing(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    setCancellingId(bookingId);
    try {
      await axios.patch(`http://localhost:5000/api/bookings/${bookingId}/cancel`);
      setBookings(prev => prev.filter(b => b._id !== bookingId));
      toast.success('Booking cancelled successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel booking');
    } finally {
      setCancellingId(null);
    }
  };

  const joinDate = new Date(user.createdAt || Date.now()).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    day: 'numeric'
  });

  return (
    <div className="container py-8 fade-in min-h-screen">
      
      {/* Top Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
          Welcome, {user.name.split(' ')[0]}
        </h1>
        <p className="text-muted">{new Date().toLocaleDateString('en-US', { weekday: 'short', day: '2-digit', month: 'long', year: 'numeric' })}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Profile Info & Edit Panel */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl relative overflow-hidden flex flex-col shadow-sm">
          {/* Aesthetic Background */}
          <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-primary/20 to-secondary/20 z-0"></div>
          
          <div className="relative z-10 flex justify-between items-start mt-6">
            <div className="flex items-center gap-4">
              <div className="relative w-20 h-20 sm:w-24 sm:h-24">
                <input 
                  type="file" 
                  id="profile-upload" 
                  className="hidden" 
                  accept="image/jpeg, image/png"
                  onChange={handleImageChange}
                  disabled={isSaving}
                />
                <label htmlFor="profile-upload" className="w-full h-full rounded-full border-4 border-surface shadow-md overflow-hidden block relative cursor-pointer group">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center">
                       <span className="text-3xl font-black text-primary">{user.name?.charAt(0)?.toUpperCase()}</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera className="text-white" size={24} />
                  </div>
                </label>
                {/* Persistent Camera Badge */}
                <label 
                  htmlFor="profile-upload" 
                  className="absolute bottom-0 right-0 bg-primary text-white p-1.5 sm:p-2 rounded-full shadow-lg cursor-pointer hover:scale-105 transition-transform z-10 border-2 border-surface"
                  title="Upload profile photo"
                >
                  <Camera size={14} className="sm:w-4 sm:h-4 w-3.5 h-3.5" />
                </label>
              </div>
              
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-text">{user.name}</h2>
                <p className="text-muted text-sm flex items-center gap-1 sm:gap-2">
                  <Mail size={14}/> {user.email}
                </p>
              </div>
            </div>
            
            <button 
              onClick={() => isEditing ? handleSave() : setIsEditing(true)}
              disabled={isSaving}
              className={`btn ${isEditing ? 'btn--primary' : 'bg-primary/10 text-primary hover:bg-primary/20'} px-6 py-2 rounded-lg font-medium transition-colors flex items-center gap-2`}
            >
              {isSaving ? (
                <>Saving...</>
              ) : isEditing ? (
                <><Check size={16}/> Save</>
              ) : (
                <><Edit2 size={16}/> Edit</>
              )}
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted uppercase tracking-wider ml-1">Full Name</label>
              <input 
                name="name"
                value={formData.name}
                onChange={handleChange}
                disabled={!isEditing}
                className="input glass-input w-full bg-surface-hover/50 border-transparent disabled:opacity-80"
                placeholder="Jane Doe"
              />
            </div>
            
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted uppercase tracking-wider ml-1">Phone Number</label>
              <input 
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                disabled={!isEditing}
                className="input glass-input w-full bg-surface-hover/50 border-transparent disabled:opacity-80"
                placeholder="+1 234 567 890"
              />
            </div>
            
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted uppercase tracking-wider ml-1">Email Address</label>
              <input 
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                disabled={!isEditing}
                className="input glass-input w-full bg-surface-hover/50 border-transparent disabled:opacity-80"
                placeholder="jane@example.com"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted uppercase tracking-wider ml-1">Role / Status</label>
              <div className="input glass-input w-full bg-surface-hover/50 border-transparent opacity-80 flex items-center capitalize gap-2">
                <Activity size={16} className="text-primary"/>
                {user.role} ({user.isVerified ? 'Verified' : 'Pending'})
              </div>
            </div>
            
            {isEditing && (
              <div className="space-y-1 md:col-span-2 mt-2">
                <label className="text-xs font-semibold text-muted uppercase tracking-wider ml-1">Profile Photo</label>
                <div className="relative">
                  <input 
                    type="file"
                    accept="image/jpeg, image/png"
                    onChange={handleImageChange}
                    className="block w-full text-sm text-text
                      file:mr-4 file:py-2.5 file:px-4
                      file:rounded-full file:border-0
                      file:text-sm file:font-bold
                      file:bg-primary file:text-white
                      hover:file:bg-primary/90
                      cursor-pointer bg-surface-hover/50 rounded-xl p-2 border border-border/50
                      focus:outline-none transition-all shadow-sm"
                  />
                </div>
                <p className="text-xs text-muted ml-1 mt-1">Select a new image to update your avatar.</p>
              </div>
            )}
          </div>
          
          {isEditing && (
            <div className="mt-6 flex justify-end">
              <button onClick={() => { setIsEditing(false); setProfileImage(null); if (user.profilePhoto) setImagePreview(`http://localhost:5000${user.profilePhoto}`); else setImagePreview(null); }} className="btn btn--outline rounded-lg text-muted hover:text-text border-transparent hover:border-border mr-2">
                <X size={16} className="inline mr-1"/> Cancel
              </button>
            </div>
          )}

        </div>

        {/* Sidebar Mini Stats Widget */}
        <div className="lg:col-span-1 flex flex-col gap-6">
           <div className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center text-center shadow-sm relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
             <Calendar className="text-primary/40 mb-3" size={40} />
             <h3 className="text-3xl font-black text-text mb-1">{new Date(user.createdAt || Date.now()).getFullYear()}</h3>
             <p className="text-muted text-sm font-medium">Year Joined</p>
             <p className="text-xs text-muted/70 mt-3 bg-surface-hover px-3 py-1 rounded-full">Member since {joinDate}</p>
           </div>
           
           <div className="glass-panel p-6 rounded-2xl flex flex-col justify-center shadow-sm">
             <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><History size={20} className="text-secondary"/> Activity Stats</h3>
             <div className="flex justify-between items-center py-3 border-b border-border/40">
               <span className="text-muted font-medium">Total Bookings</span>
               <span className="font-bold text-xl text-primary">{bookings.filter(b => b.status !== 'cancelled').length}</span>
             </div>
             <div className="flex justify-between items-center py-3">
               <span className="text-muted font-medium">Completed Rides</span>
               <span className="font-bold text-xl text-success">
                 {bookings.filter(b => b.status !== 'cancelled' && (Date.parse(b.endDate) < Date.now() || b.status === 'completed')).length}
               </span>
             </div>
           </div>
        </div>

      </div>

      {/* Ride History Bottom Section */}
      <div className="mt-8">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><MapPin size={24} className="text-primary"/> Recent Ride History</h2>
        
        {fetchingBookings ? (
          <div className="p-8 text-center glass-panel rounded-2xl text-muted animate-pulse">Loading rides...</div>
        ) : bookings.filter(b => b.status !== 'cancelled').length === 0 ? (
          <div className="p-12 text-center glass-panel rounded-2xl border-dashed border-2 border-border/60">
            <div className="w-16 h-16 rounded-full bg-surface-hover flex items-center justify-center mx-auto mb-4">
              <History size={24} className="text-muted" />
            </div>
            <h3 className="text-lg font-bold text-text mb-2">No rides yet</h3>
            <p className="text-muted mb-6">Looks like you haven't completed any rides with us.</p>
            <Link to="/browse" className="btn btn--primary">Browse Vehicles</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
             {bookings.filter(b => b.status !== 'cancelled').map(booking => (
               <div key={booking._id} className="glass-panel p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow group">
                 <div className="flex justify-between items-start mb-4">
                   <div>
                     <h4 className="font-bold text-lg">{booking.vehicle?.brand} {booking.vehicle?.model}</h4>
                     <p className="text-sm text-primary font-medium">{booking.vehicle?.vehicleNumber}</p>
                   </div>
                   <span className={`text-xs px-2 py-1 rounded-full font-bold uppercase tracking-wider ${booking.status === 'pending' ? 'bg-warning/10 text-warning' : booking.status === 'confirmed' ? 'bg-success/10 text-success' : 'bg-surface-hover text-muted'}`}>
                     {booking.status}
                   </span>
                 </div>
                 
                 <div className="space-y-2 text-sm text-muted">
                   <div className="flex justify-between">
                     <span>Start:</span>
                     <span className="font-medium text-text">{new Date(booking.startDate).toLocaleDateString()}</span>
                   </div>
                   <div className="flex justify-between">
                     <span>End:</span>
                     <span className="font-medium text-text">{new Date(booking.endDate).toLocaleDateString()}</span>
                   </div>
                   <div className="flex justify-between border-t border-border/40 mt-2 pt-2">
                     <span>Total Cost:</span>
                     <span className="font-bold text-lg text-text">₹{booking.totalPrice}</span>
                   </div>

                  {/* Cancel button for pending/confirmed */}
                  {(booking.status === 'pending' || booking.status === 'confirmed') && (
                    <button
                      onClick={() => handleCancelBooking(booking._id)}
                      disabled={cancellingId === booking._id}
                      style={{
                        marginTop: '1rem',
                        width: '100%',
                        padding: '0.45rem 0',
                        borderRadius: '0.75rem',
                        border: '1px solid rgba(170,51,51,0.35)',
                        background: 'rgba(170,51,51,0.08)',
                        color: '#e07070',
                        fontWeight: '600',
                        fontSize: '0.8rem',
                        cursor: cancellingId === booking._id ? 'not-allowed' : 'pointer',
                        opacity: cancellingId === booking._id ? 0.6 : 1,
                        transition: 'all 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.4rem',
                      }}
                      onMouseEnter={e => { if (cancellingId !== booking._id) { e.currentTarget.style.background = 'rgba(170,51,51,0.18)'; e.currentTarget.style.borderColor = 'rgba(170,51,51,0.6)'; } }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'rgba(170,51,51,0.08)'; e.currentTarget.style.borderColor = 'rgba(170,51,51,0.35)'; }}
                    >
                      <X size={13} />
                      {cancellingId === booking._id ? 'Cancelling...' : 'Cancel Booking'}
                    </button>
                  )}

                </div>
               </div>
             ))}
          </div>
        )}
      </div>

    </div>
  );
}
