import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { 
  Users, 
  Trash2, 
  ChevronLeft,
  Search,
  ClipboardList,
  CheckCircle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';

export default function PartTimeRequests() {
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchWorkers();
  }, []);

  const fetchWorkers = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:5000/api/admin/part-time-workers');
      // Only show unverified workers or as requested
      const data = Array.isArray(res.data) ? res.data : [];
      setWorkers(data.filter(w => !w?.isVerified));
    } catch (error) {
      toast.error('Failed to fetch part-time workers');
      console.error('Fetch workers error:', error);
      setWorkers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyWorker = async (userId) => {
    if (!window.confirm('Mark this worker as verified? They will be moved to the Users list.')) return;
    try {
      await axios.put(`http://localhost:5000/api/admin/users/${userId}/verify`);
      toast.success('Worker verified successfully');
      setWorkers(workers.filter(w => w._id !== userId));
    } catch (error) {
      toast.error('Failed to verify worker');
    }
  };

  const handleDeleteWorker = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this worker application?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/admin/users/${userId}`);
      toast.success('Worker deleted');
      setWorkers(workers.filter(w => w._id !== userId));
    } catch (error) {
      toast.error('Failed to delete worker');
    }
  };

  const filteredWorkers = workers.filter(worker => {
    const name = worker?.name?.toLowerCase() || '';
    const email = worker?.email?.toLowerCase() || '';
    const query = searchQuery.toLowerCase();
    return name.includes(query) || email.includes(query);
  });

  if (loading) return <LoadingSpinner />;

  return (
    <div className="admin-dashboard fade-in">
      <div className="container py-12">
        <header className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-glass">
          <div>
            <div className="flex items-center gap-4 mb-3">
              <button 
                onClick={() => navigate('/admin')}
                className="p-2.5 bg-muted/5 hover:bg-muted/10 border border-glass rounded-xl transition-all text-muted hover:text-primary group"
                title="Back to Dashboard"
              >
                <ChevronLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
              </button>
              <h1 className="text-5xl font-extrabold text-gradient tracking-tight">Worker Requests</h1>
            </div>
            <p className="text-muted text-lg font-medium opacity-80 pl-16">Review registration folders for part-time service providers</p>
          </div>
          
          <div className="glass-card p-3 px-6 flex items-center gap-4 border-glass shadow-lg shadow-primary/5">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <ClipboardList size={28} />
            </div>
            <div>
              <p className="text-xs font-bold text-muted uppercase tracking-widest mb-1">Queue Status</p>
              <p className="font-extrabold text-2xl leading-none">{workers.length} Pending</p>
            </div>
          </div>
        </header>

        {/* Search Bar */}
        <div className="mb-10 max-w-2xl">
          <div className="glass-card p-2 flex items-center border-glass shadow-inner bg-admin-bg/10 relative transition-all group focus-within:ring-2 focus-within:ring-primary/20">
            <div className="pl-6 text-muted/40 group-focus-within:text-primary transition-colors">
              <Search size={22} />
            </div>
            <input 
              type="text" 
              placeholder="Search by worker name or email..."
              className="w-full bg-transparent border-none focus:ring-0 px-4 h-12 text-lg text-white placeholder:text-muted/30 font-medium" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Content Area */}
        <div className="glass-card overflow-hidden border-glass shadow-2xl bg-admin-bg/5">
          <div className="overflow-x-auto">
            <table className="admin-table w-full">
              <thead>
                <tr className="border-b border-white/5 bg-black/10">
                  <th className="text-left py-5 px-6 w-[35%]">Worker Details</th>
                  <th className="text-left py-5 px-6 w-[25%]">Contact</th>
                  <th className="text-center py-5 px-6 w-[20%]">Status</th>
                  <th className="text-right py-5 px-6 w-[20%]">Management</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-muted/5">
                {filteredWorkers.map(worker => (
                  <tr 
                    key={worker._id} 
                    className="hover:bg-white/[0.03] transition-all group cursor-pointer border-b border-white/[0.03]"
                    onClick={() => navigate(`/admin/requests/${worker._id}`)}
                  >
                    <td className="px-6 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-primary font-bold text-xl border border-primary/20 shadow-glow-sm">
                          {(worker.name || worker.email || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-xl text-white group-hover:text-primary transition-colors">{worker.name || 'New Applicant'}</p>
                          <p className="text-muted/60 text-sm font-medium">{worker.email || 'No email provided'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <p className="text-sm font-mono text-muted group-hover:text-white transition-colors">{worker.phone || 'N/A'}</p>
                    </td>
                    <td className="px-6 py-6 text-center">
                      <span className="badge badge--warning shadow-glow-sm inline-flex">
                        Pending Verification
                      </span>
                    </td>
                    <td className="px-6 py-6 text-right">
                      <div className="flex justify-end gap-3" onClick={(e) => e.stopPropagation()}>
                        <button 
                          onClick={() => handleVerifyWorker(worker._id)}
                          className="w-11 h-11 flex items-center justify-center text-success bg-success/5 hover:bg-success/20 border border-success/10 hover:border-success/30 rounded-xl transition-all shadow-lg hover:shadow-success/20"
                          title="Verify Worker"
                        >
                          <CheckCircle size={22} />
                        </button>
                        <button 
                          onClick={() => handleDeleteWorker(worker._id)}
                          className="w-11 h-11 flex items-center justify-center text-white/40 hover:text-error bg-white/5 hover:bg-error/10 border border-white/5 hover:border-error/20 rounded-xl transition-all shadow-lg hover:shadow-error/20"
                          title="Delete Worker"
                        >
                          <Trash2 size={22} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredWorkers.length === 0 && (
                  <tr>
                    <td colSpan="4" className="px-6 py-12 text-center text-muted">
                      No part-time workers found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
