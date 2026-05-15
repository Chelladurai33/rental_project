import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { Car, Bike, AlertCircle, CheckCircle, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const VehicleRegistration = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [vehicleType, setVehicleType] = useState('car');
  
  const [formData, setFormData] = useState({
    brand: '',
    model: '',
    year: '',
    vehicleNumber: '',
    pricePerDay: '',
    seats: '',
    fuelType: 'Petrol',
    transmission: 'Manual',
    address: ''
  });

  const [files, setFiles] = useState({
    vehiclePhoto: null,
    vehicleBookPhoto: null,
    pollutionCertificate: null,
    insurancePhoto: null
  });

  const [previews, setPreviews] = useState({
    vehiclePhoto: null,
    vehicleBookPhoto: null,
    pollutionCertificate: null,
    insurancePhoto: null
  });

  const [mapPosition, setMapPosition] = useState({ lat: 20.5937, lng: 78.9629 });
  const [pinSet, setPinSet] = useState(false);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => {
          setMapPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        () => {}, 
        { enableHighAccuracy: true }
      );
    }
  }, []);

  function MapController() {
    const map = useMap();
    useEffect(() => {
      if (pinSet) {
        map.flyTo([mapPosition.lat, mapPosition.lng], 18, { animate: true });
      } else if (mapPosition.lat !== 20.5937) {
        map.flyTo([mapPosition.lat, mapPosition.lng], 14, { animate: true });
      }
    }, [mapPosition, pinSet, map]);
    return null;
  }

  function LocationMarker() {
    useMapEvents({
      async click(e) {
        setMapPosition(e.latlng);
        setPinSet(true);
        
        // Reverse geocoding to auto-fill the address text with high precision
        try {
          const res = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${e.latlng.lat}&lon=${e.latlng.lng}&zoom=18&addressdetails=1`);
          if (res.data && res.data.display_name) {
            setFormData(prev => ({ ...prev, address: res.data.display_name }));
            // Clear any address errors if they existed
            setError('');
          }
        } catch (error) {
          console.error('Reverse geocoding failed', error);
        }
      },
    });
    return pinSet ? <Marker position={mapPosition}></Marker> : null;
  }

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('userRole');
    
    if (!token) {
      toast.error('Please login first');
      navigate('/login');
    } else if (userRole !== 'part-time') {
      toast.error('Only part-time workers can register vehicles');
      navigate('/');
    }
  }, [navigate]);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    const fieldName = e.target.name;
    
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${fieldName} must be less than 5MB`);
        return;
      }
      
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        toast.error(`${fieldName} must be JPG, PNG, or PDF`);
        return;
      }
      
      setFiles({
        ...files,
        [fieldName]: file
      });
      
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreviews({
            ...previews,
            [fieldName]: reader.result
          });
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!formData.brand) {
      setError('Brand is required');
      setLoading(false);
      return;
    }
    if (!formData.model) {
      setError('Model is required');
      setLoading(false);
      return;
    }
    if (!formData.year) {
      setError('Year is required');
      setLoading(false);
      return;
    }
    if (!formData.vehicleNumber) {
      setError('Vehicle number is required');
      setLoading(false);
      return;
    }
    if (!formData.pricePerDay) {
      setError('Price per day is required');
      setLoading(false);
      return;
    }
    if (!formData.seats) {
      setError('Number of seats is required');
      setLoading(false);
      return;
    }
    if (!files.vehiclePhoto) {
      setError('Vehicle photo is required');
      setLoading(false);
      return;
    }
    if (!files.vehicleBookPhoto) {
      setError('Vehicle book (RC) is required');
      setLoading(false);
      return;
    }
    if (!files.pollutionCertificate) {
      setError('Pollution certificate is required');
      setLoading(false);
      return;
    }
    if (!formData.address) {
      setError('Address is required');
      setLoading(false);
      return;
    }
    if (!pinSet) {
      setError('Please click on the map to pin your exact vehicle location');
      setLoading(false);
      return;
    }

    const token = localStorage.getItem('token');
    
    if (!token) {
      setError('Please login again');
      setLoading(false);
      return;
    }

    const data = new FormData();
    data.append('vehicleType', vehicleType);
    data.append('brand', formData.brand);
    data.append('model', formData.model);
    data.append('year', formData.year);
    data.append('vehicleNumber', formData.vehicleNumber);
    data.append('pricePerDay', formData.pricePerDay);
    data.append('seats', formData.seats);
    data.append('fuelType', formData.fuelType);
    data.append('transmission', formData.transmission);
    data.append('vehiclePhoto', files.vehiclePhoto);
    data.append('vehicleBookPhoto', files.vehicleBookPhoto);
    data.append('pollutionCertificate', files.pollutionCertificate);
    if (files.insurancePhoto) {
      data.append('insurancePhoto', files.insurancePhoto);
    }
    data.append('address', formData.address);

    try {
      data.append('lat', mapPosition.lat);
      data.append('lng', mapPosition.lng);

      const response = await axios.post('http://localhost:5000/api/vehicles/register', data, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      setSuccess('Vehicle registered successfully! Waiting for admin approval.');
      toast.success('Vehicle registered successfully!');
      
      setFormData({
        brand: '',
        model: '',
        year: '',
        vehicleNumber: '',
        pricePerDay: '',
        seats: '',
        fuelType: 'Petrol',
        transmission: 'Manual',
        address: ''
      });
      setPinSet(false);
      setFiles({
        vehiclePhoto: null,
        vehicleBookPhoto: null,
        pollutionCertificate: null,
        insurancePhoto: null
      });
      setPreviews({
        vehiclePhoto: null,
        vehicleBookPhoto: null,
        pollutionCertificate: null,
        insurancePhoto: null
      });
      
      setTimeout(() => {
        navigate('/');
      }, 3000);
      
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed. Please try again.');
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    container: {
      minHeight: '100vh',
      padding: '3rem 1rem',
      color: 'var(--clr-text-light)',
    },
    card: {
      maxWidth: '64rem',
      margin: '0 auto',
      padding: '2rem',
    },
    header: {
      textAlign: 'center',
      marginBottom: '2rem',
    },
    headerTitle: {
      fontFamily: 'var(--font-head)',
      fontSize: 'clamp(2rem, 3vw, 2.5rem)',
      color: 'var(--clr-gold)',
      fontStyle: 'italic',
      marginBottom: '0.5rem',
    },
    form: {
      display: 'flex',
      flexDirection: 'column',
      gap: '2rem',
    },
    errorBox: {
      background: 'rgba(220, 60, 60, 0.1)',
      border: '1px solid rgba(220, 60, 60, 0.3)',
      padding: '1rem',
      borderRadius: '12px',
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
    },
    successBox: {
      background: 'rgba(34, 197, 94, 0.1)',
      border: '1px solid rgba(34, 197, 94, 0.3)',
      padding: '1rem',
      borderRadius: '12px',
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
    },
    sectionTitle: {
      fontSize: '1.125rem',
      fontFamily: 'var(--font-head)',
      color: 'var(--clr-gold-light)',
      marginBottom: '1rem',
      display: 'block',
      letterSpacing: '0.05em',
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '1.5rem',
    },
    input: {
      width: '100%',
      padding: '0.75rem 1rem',
      background: 'rgba(196, 164, 132, 0.05)',
      border: '1px solid rgba(196, 164, 132, 0.2)',
      borderRadius: '8px',
      color: 'var(--clr-text-dark)',
      fontFamily: 'var(--font-body)',
      fontSize: '0.9rem',
      outline: 'none',
    },
    fileInputContainer: {
      border: '1px dashed rgba(196, 164, 132, 0.4)',
      borderRadius: '12px',
      padding: '1.5rem',
      background: 'rgba(196, 164, 132, 0.02)',
      transition: 'all 0.3s ease',
    },
    fileInput: {
      width: '100%',
      color: 'var(--clr-text-dark2)',
      fontSize: '0.85rem',
      marginTop: '0.5rem',
    },
    typeButton: {
      padding: '1.5rem',
      borderRadius: '12px',
      border: '1px solid rgba(196, 164, 132, 0.2)',
      background: 'rgba(196, 164, 132, 0.05)',
      color: 'var(--clr-text-dark2)',
      cursor: 'pointer',
      textAlign: 'center',
      transition: 'all 0.3s ease',
    },
    typeButtonActive: {
      borderColor: 'var(--clr-gold)',
      background: 'rgba(196, 164, 132, 0.15)',
      color: 'var(--clr-gold)',
      boxShadow: '0 0 20px rgba(196, 164, 132, 0.1)',
    },
    label: {
      fontSize: '0.8rem',
      fontWeight: '500',
      color: 'var(--clr-text-dark)',
      marginBottom: '0.5rem',
      display: 'block',
      letterSpacing: '0.05em',
      textTransform: 'uppercase',
    }
  };

  return (
    <>
      <Navbar />
      <div style={styles.container}>
        <div className="global-glass-card" style={styles.card}>
          <div style={styles.header}>
            <h1 style={styles.headerTitle}>Register Your Vehicle</h1>
            <p style={{ color: 'var(--clr-text-dark2)', fontSize: '0.9rem' }}>
              As a part-time worker, you can list your vehicle for rent
            </p>
          </div>
          
          <form onSubmit={handleSubmit} style={styles.form}>
            {error && (
              <div style={styles.errorBox}>
                <AlertCircle size={20} color="#ef4444" />
                <p style={{ color: '#ef4444', fontSize: '0.9rem', margin: 0 }}>{error}</p>
              </div>
            )}
            
            {success && (
              <div style={styles.successBox}>
                <CheckCircle size={20} color="#22c55e" />
                <p style={{ color: '#22c55e', fontSize: '0.9rem', margin: 0 }}>{success}</p>
              </div>
            )}
            
            <div>
              <label style={styles.sectionTitle}>Step 1: Select Vehicle Type</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                <button
                  type="button"
                  onClick={() => setVehicleType('car')}
                  style={{ ...styles.typeButton, ...(vehicleType === 'car' ? styles.typeButtonActive : {}) }}
                >
                  <Car style={{ width: '2.5rem', height: '2.5rem', margin: '0 auto 0.5rem' }} />
                  <span style={{ fontWeight: '500', fontSize: '1.1rem', fontFamily: 'var(--font-head)' }}>Car</span>
                  <p style={{ fontSize: '0.75rem', marginTop: '0.25rem', opacity: 0.7 }}>4 Wheeler</p>
                </button>
                <button
                  type="button"
                  onClick={() => setVehicleType('bike')}
                  style={{ ...styles.typeButton, ...(vehicleType === 'bike' ? styles.typeButtonActive : {}) }}
                >
                  <Bike style={{ width: '2.5rem', height: '2.5rem', margin: '0 auto 0.5rem' }} />
                  <span style={{ fontWeight: '500', fontSize: '1.1rem', fontFamily: 'var(--font-head)' }}>Bike</span>
                  <p style={{ fontSize: '0.75rem', marginTop: '0.25rem', opacity: 0.7 }}>2 Wheeler</p>
                </button>
              </div>
            </div>
            
            <div>
              <label style={styles.sectionTitle}>Step 2: Enter Vehicle Details</label>
              <div style={styles.grid}>
                <div>
                  <label style={styles.label}>Brand *</label>
                  <input type="text" name="brand" value={formData.brand} onChange={handleInputChange} placeholder="e.g., Toyota, Honda" style={styles.input} required />
                </div>
                <div>
                  <label style={styles.label}>Model *</label>
                  <input type="text" name="model" value={formData.model} onChange={handleInputChange} placeholder="e.g., Camry, Civic" style={styles.input} required />
                </div>
                <div>
                  <label style={styles.label}>Year *</label>
                  <input type="number" name="year" value={formData.year} onChange={handleInputChange} placeholder="e.g., 2020" style={styles.input} required />
                </div>
                <div>
                  <label style={styles.label}>Vehicle Number *</label>
                  <input type="text" name="vehicleNumber" value={formData.vehicleNumber} onChange={handleInputChange} placeholder="e.g., KA01AB1234" style={styles.input} required />
                </div>
                <div>
                  <label style={styles.label}>Price Per Day (₹) *</label>
                  <input type="number" name="pricePerDay" value={formData.pricePerDay} onChange={handleInputChange} placeholder="e.g., 1500" style={styles.input} required />
                </div>
                <div>
                  <label style={styles.label}>Seats *</label>
                  <input type="number" name="seats" value={formData.seats} onChange={handleInputChange} placeholder="e.g., 4" style={styles.input} required />
                </div>
                <div>
                  <label style={styles.label}>Fuel Type *</label>
                  <select name="fuelType" value={formData.fuelType} onChange={handleInputChange} style={styles.input}>
                    <option value="Petrol" style={{ background: '#0f2a25', color: '#fff' }}>Petrol</option>
                    <option value="Diesel" style={{ background: '#0f2a25', color: '#fff' }}>Diesel</option>
                    <option value="Electric" style={{ background: '#0f2a25', color: '#fff' }}>Electric</option>
                    <option value="Hybrid" style={{ background: '#0f2a25', color: '#fff' }}>Hybrid</option>
                  </select>
                </div>
                <div>
                  <label style={styles.label}>Transmission *</label>
                  <select name="transmission" value={formData.transmission} onChange={handleInputChange} style={styles.input}>
                    <option value="Manual" style={{ background: '#0f2a25', color: '#fff' }}>Manual</option>
                    <option value="Automatic" style={{ background: '#0f2a25', color: '#fff' }}>Automatic</option>
                  </select>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={styles.label}>Complete Vehicle Address *</label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="e.g., #123, Main Street, Koramangala 5th Block, Bangalore 560095"
                    style={{ ...styles.input, minHeight: '100px', resize: 'vertical' }}
                    required
                  />
                </div>
                
                <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}>
                  <label style={styles.label}>Pin Exact Location on Map *</label>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <p style={{ fontSize: '0.8rem', color: 'var(--clr-text-dark2)', margin: 0 }}>
                      Click anywhere on the map to pin your exact village or street location.
                    </p>
                    <button 
                      type="button" 
                      onClick={() => {
                        if (navigator.geolocation) {
                          navigator.geolocation.getCurrentPosition(
                            pos => {
                              setMapPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude });
                              setPinSet(true);
                            },
                            () => toast.error('Location access denied'),
                            { enableHighAccuracy: true }
                          );
                        }
                      }}
                      style={{ background: 'var(--clr-gold)', color: '#040e0c', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                    >
                      <MapPin size={12} /> Locate Me Automatically
                    </button>
                  </div>
                  <div style={{ height: '400px', width: '100%', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(196,164,132,0.2)' }}>
                    <MapContainer 
                      center={[mapPosition.lat, mapPosition.lng]} 
                      zoom={pinSet ? 18 : (mapPosition.lat !== 20.5937 ? 14 : 5)} 
                      style={{ height: '100%', width: '100%' }}
                    >
                      <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        maxZoom={19}
                      />
                      <MapController />
                      <LocationMarker />
                    </MapContainer>
                  </div>
                </div>
              </div>
            </div>
            
            <div>
              <label style={styles.sectionTitle}>Step 3: Upload Documents</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={styles.fileInputContainer}>
                  <label style={styles.label}>Vehicle Photo *</label>
                  <input type="file" name="vehiclePhoto" accept="image/*" onChange={handleFileChange} style={styles.fileInput} required />
                  {previews.vehiclePhoto && <img src={previews.vehiclePhoto} alt="Preview" style={{ marginTop: '1rem', height: '100px', width: '150px', objectFit: 'cover', borderRadius: '8px', border: '1px solid rgba(196,164,132,0.3)' }} />}
                </div>
                <div style={styles.fileInputContainer}>
                  <label style={styles.label}>Vehicle Book (RC) *</label>
                  <input type="file" name="vehicleBookPhoto" accept="image/*,application/pdf" onChange={handleFileChange} style={styles.fileInput} required />
                </div>
                <div style={styles.fileInputContainer}>
                  <label style={styles.label}>Pollution Certificate *</label>
                  <input type="file" name="pollutionCertificate" accept="image/*,application/pdf" onChange={handleFileChange} style={styles.fileInput} required />
                </div>
                <div style={styles.fileInputContainer}>
                  <label style={styles.label}>Insurance Certificate (Optional)</label>
                  <input type="file" name="insurancePhoto" accept="image/*,application/pdf" onChange={handleFileChange} style={styles.fileInput} />
                </div>
              </div>
            </div>
            
            <button type="submit" disabled={loading} className="btn btn--primary" style={{ marginTop: '1rem', padding: '1rem', fontSize: '1rem', justifyContent: 'center' }}>
              {loading ? 'Registering Vehicle...' : 'Register Vehicle'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default VehicleRegistration;