import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { 
  ChevronLeft,
  ClipboardList,
  CheckCircle,
  X,
  FileText,
  Image as ImageIcon,
  Shield,
  Car,
  Trash2,
  Mail,
  Phone,
  Calendar
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

export default function RequestDetails() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [worker, setWorker] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, [userId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch all users to find this specific one (or a dedicated endpoint if available)
      const usersRes = await axios.get('http://localhost:5000/api/admin/users');
      const foundWorker = usersRes.data.find(u => u._id === userId);
      
      if (!foundWorker) {
        toast.error('Worker not found');
        navigate('/admin/requests');
        return;
      }
      setWorker(foundWorker);

      // Fetch vehicles
      const vehiclesRes = await axios.get(`http://localhost:5000/api/admin/users/${userId}/vehicles`);
      setVehicles(Array.isArray(vehiclesRes.data) ? vehiclesRes.data : []);
    } catch (error) {
      toast.error('Failed to load application details');
      console.error('Fetch detail error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyWorker = async () => {
    if (!window.confirm('Examine these documents carefully. Approve this worker application?')) return;
    
    setActionLoading(true);
    try {
      await axios.put(`http://localhost:5000/api/admin/users/${userId}/verify`);
      toast.success('Application Approved! Worker is now verified.');
      navigate('/admin/requests');
    } catch (error) {
      toast.error('Failed to verify worker');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteWorker = async () => {
    if (!window.confirm('Reject and delete this application? This action cannot be undone.')) return;
    
    setActionLoading(true);
    try {
      await axios.delete(`http://localhost:5000/api/admin/users/${userId}`);
      toast.success('Application Rejected and removed from queue');
      navigate('/admin/requests');
    } catch (error) {
      toast.error('Failed to delete worker');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="admin-dashboard fade-in">
      <div className="container py-12">
        <header className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-glass">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => navigate('/admin/requests')}
              className="p-3 bg-muted/5 hover:bg-muted/10 border border-glass rounded-2xl transition-all text-muted hover:text-primary group"
            >
              <ChevronLeft size={28} className="group-hover:-translate-x-1 transition-transform" />
            </button>
            <div>
              <h1 className="text-5xl font-extrabold text-gradient tracking-tight mb-2">Review Application</h1>
              <p className="text-muted text-lg font-medium opacity-80">Carefully examine documents before verification</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <button 
              onClick={handleDeleteWorker}
              disabled={actionLoading}
              className="px-8 py-4 bg-error/10 hover:bg-error/20 border border-error/20 text-error font-black text-[10px] uppercase tracking-[0.2em] rounded-2xl transition-all flex items-center justify-center gap-2"
            >
              <Trash2 size={16} /> Reject Application
            </button>
            <button 
              onClick={handleVerifyWorker}
              disabled={actionLoading}
              className="px-8 py-4 bg-gradient-to-r from-success to-primary text-white font-black text-[10px] uppercase tracking-[0.2em] rounded-2xl transition-all shadow-glow hover:shadow-success/40 hover:-translate-y-1 flex items-center justify-center gap-2"
            >
              <CheckCircle size={16} /> Approve & Verify
            </button>
          </div>
        </header>

        {/* Worker Info Card */}
        <div className="glass-card p-8 mb-12 border-glass bg-admin-bg/20">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-4xl font-bold shadow-glow">
              {(worker?.name || worker?.email || 'U').charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p className="text-[10px] font-black text-muted/60 uppercase tracking-[0.2em] mb-1">Full Name</p>
                <p className="text-2xl font-black text-white">{worker?.name || 'New Applicant'}</p>
              </div>
              <div>
                <p className="text-[10px] font-black text-muted/60 uppercase tracking-[0.2em] mb-1">Email Address</p>
                <div className="flex items-center gap-2 text-white/80 font-medium">
                  <Mail size={16} className="text-primary" />
                  {worker?.email}
                </div>
              </div>
              <div>
                <p className="text-[10px] font-black text-muted/60 uppercase tracking-[0.2em] mb-1">Phone Number</p>
                <div className="flex items-center gap-2 text-white/80 font-medium">
                  <Phone size={16} className="text-primary" />
                  {worker?.phone || 'Not Provided'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Vehicles Review Section */}
        <div className="space-y-12">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <ClipboardList size={24} />
            </div>
            <h2 className="text-3xl font-black text-white">Submitted Asset Folders ({vehicles.length})</h2>
          </div>

          {vehicles.length > 0 ? (
            <div className="space-y-10">
              {vehicles.map((vehicle) => (
                <div key={vehicle._id} className="relative p-10 rounded-[3rem] bg-white/[0.02] border border-white/5 overflow-hidden group">
                  <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:opacity-10 transition-opacity">
                     <Car size={200} />
                  </div>
                  
                  <div className="flex flex-col md:flex-row justify-between items-start gap-8 mb-10 relative z-10">
                    <div>
                      <div className="flex items-center gap-4 mb-3">
                        <h3 className="text-4xl font-black text-white">{vehicle.brand} {vehicle.model}</h3>
                        <span className="px-4 py-1.5 bg-primary/20 text-primary text-xs font-black uppercase tracking-widest rounded-full border border-primary/20">
                          {vehicle.vehicleType}
                        </span>
                      </div>
                      <div className="flex items-center gap-4">
                        <p className="text-primary font-mono text-xl tracking-widest bg-primary/5 inline-block px-4 py-2 rounded-xl border border-primary/10">
                          {vehicle.vehicleNumber}
                        </p>
                        <p className="text-muted/60 font-medium">
                          <Calendar size={16} className="inline mr-2" />
                          {vehicle.year} Model
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
                    {Object.entries(vehicle.images || {}).map(([key, value]) => (
                      value && (
                        <div key={key} className="space-y-4 group/item">
                          <p className="text-[10px] font-black text-muted/60 uppercase tracking-[0.2em] ml-2">{key.replace(/([A-Z])/g, ' $1')}</p>
                          <div className="relative aspect-[4/3] rounded-3xl overflow-hidden border border-white/5 group-hover/item:border-primary/30 transition-all shadow-2xl bg-admin-bg/40">
                            {value.toLowerCase().endsWith('.pdf') ? (
                              <a href={`http://localhost:5000${value}`} target="_blank" rel="noreferrer" className="w-full h-full flex flex-col items-center justify-center gap-4 hover:bg-white/5 transition-colors">
                                <div className="w-20 h-20 rounded-2xl bg-error/10 flex items-center justify-center text-error border border-error/10">
                                  <FileText size={40} />
                                </div>
                                <span className="text-xs font-black text-error border-b border-error/20 pb-0.5">OPEN DOCUMENT</span>
                              </a>
                            ) : (
                              <div className="w-full h-full relative cursor-pointer" onClick={() => window.open(`http://localhost:5000${value}`, '_blank')}>
                                <img 
                                  src={`http://localhost:5000${value}`} 
                                  alt={key} 
                                  className="w-full h-full object-cover grayscale-[0.2] group-hover/item:grayscale-0 group-hover/item:scale-110 transition-all duration-700"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover/item:opacity-100 transition-opacity flex items-end p-6">
                                  <div className="w-full h-12 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center text-white text-[10px] font-black tracking-widest border border-white/20">
                                    EXPAND IMAGE
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-card p-20 flex flex-col items-center justify-center text-center border-glass">
              <div className="w-24 h-24 bg-white/5 rounded-3xl flex items-center justify-center mb-8 border border-white/10 rotate-12">
                <ImageIcon size={48} className="text-muted/40" />
              </div>
              <h3 className="text-4xl font-black text-white mb-4">No Asset Discovery</h3>
              <p className="text-muted/60 max-w-md text-xl font-medium leading-relaxed">This applicant has not yet indexed any vehicle documentation for verification.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
