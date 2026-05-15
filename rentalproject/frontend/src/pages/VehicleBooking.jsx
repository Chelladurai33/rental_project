import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import Navbar from '../components/Navbar';
import { 
  Calendar, 
  Car, 
  Fuel, 
  Settings, 
  Users, 
  Shield, 
  CheckCircle, 
  Star,
  Clock,
  CreditCard,
  ChevronLeft,
  AlertCircle,
  MapPin,
  Navigation,
  Building,
  Coffee,
  ShoppingBag,
  PlusCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Custom pickup marker
const pickupIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Component to calculate and display distance
function DistanceCalculator({ userLocation, vehicleLocation }) {
  const map = useMap();
  const [distance, setDistance] = useState(null);

  useEffect(() => {
    if (userLocation && vehicleLocation) {
      const R = 6371; // Earth's radius in km
      const lat1 = userLocation.lat * Math.PI / 180;
      const lat2 = vehicleLocation.lat * Math.PI / 180;
      const dlat = (vehicleLocation.lat - userLocation.lat) * Math.PI / 180;
      const dlng = (vehicleLocation.lng - userLocation.lng) * Math.PI / 180;
      
      const a = Math.sin(dlat/2) * Math.sin(dlat/2) +
                Math.cos(lat1) * Math.cos(lat2) *
                Math.sin(dlng/2) * Math.sin(dlng/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      const d = R * c;
      
      setDistance(d.toFixed(1));
      
      // Fit bounds to show both locations
      const bounds = L.latLngBounds([userLocation, vehicleLocation]);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [userLocation, vehicleLocation, map]);

  if (!distance) return null;
  
  return (
    <div className="distance-badge">
      <Navigation size={16} />
      <span>{distance} km away from you</span>
    </div>
  );
}

// Component to show nearby landmarks
function NearbyLandmarks({ location }) {
  const [landmarks, setLandmarks] = useState([]);

  useEffect(() => {
    // Simulated nearby landmarks based on coordinates
    // In production, you would call a Places API
    const mockLandmarks = [
      { name: "City Center Mall", type: "shopping", distance: "0.3 km", icon: <ShoppingBag size={14} />, coords: { lat: location.lat + 0.003, lng: location.lng + 0.002 } },
      { name: "Starbucks Coffee", type: "cafe", distance: "0.2 km", icon: <Coffee size={14} />, coords: { lat: location.lat - 0.002, lng: location.lng + 0.001 } },
      { name: "City Hospital", type: "hospital", distance: "0.8 km", icon: <PlusCircle size={14} />, coords: { lat: location.lat + 0.005, lng: location.lng - 0.003 } },
      { name: "Central Park", type: "park", distance: "0.5 km", icon: <Building size={14} />, coords: { lat: location.lat - 0.001, lng: location.lng - 0.004 } }
    ];
    setLandmarks(mockLandmarks);
  }, [location]);

  return (
    <div className="landmarks-container">
      <h4 className="landmarks-title">
        <MapPin size={16} /> Nearby Landmarks
      </h4>
      <div className="landmarks-list">
        {landmarks.map((landmark, index) => (
          <div key={index} className="landmark-item">
            <span className="landmark-icon">{landmark.icon}</span>
            <div className="landmark-info">
              <span className="landmark-name">{landmark.name}</span>
              <span className="landmark-distance">{landmark.distance}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function VehicleBooking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [totalPrice, setTotalPrice] = useState(0);
  const [days, setDays] = useState(0);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState('');
  const [userLocation, setUserLocation] = useState(null);
  const [locationError, setLocationError] = useState(null);

  // Vehicle location (will use vehicle data if available, fallback otherwise)
  const vehicleLocation = vehicle ? {
    lat: vehicle.lat || 12.9716,
    lng: vehicle.lng || 77.5946,
    address: vehicle.address || "MG Road, Bangalore, Karnataka 560001"
  } : {
    lat: 12.9716,
    lng: 77.5946,
    address: "MG Road, Bangalore, Karnataka 560001"
  };

  useEffect(() => {
    fetchVehicle();
    getUserLocation();
  }, [id]);

  const fetchVehicle = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/vehicles/${id}`);
      console.log('Vehicle fetched:', response.data);
      setVehicle(response.data);
    } catch (error) {
      console.error('Error fetching vehicle:', error);
      toast.error('Vehicle not found');
      setError('Vehicle not found');
    } finally {
      setLoading(false);
    }
  };

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setLocationError(null);
        },
        (error) => {
          console.log("Geolocation error:", error);
          setLocationError("Unable to get your location. Using default location.");
          // Default to vehicle location area
          setUserLocation({ lat: 12.9616, lng: 77.5846 });
        }
      );
    } else {
      setLocationError("Geolocation not supported by your browser");
      setUserLocation({ lat: 12.9616, lng: 77.5846 });
    }
  };

  const calculateTotal = () => {
    if (startDate && endDate && vehicle) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end - start);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays > 0) {
        setDays(diffDays);
        setTotalPrice(diffDays * vehicle.pricePerDay);
      } else {
        setDays(1);
        setTotalPrice(vehicle.pricePerDay);
      }
    }
  };

  useEffect(() => {
    calculateTotal();
  }, [startDate, endDate, vehicle]);

  const handleBooking = async () => {
    if (!startDate || !endDate) {
      toast.error('Please select start and end dates');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Please login to book this vehicle');
      navigate('/login', { state: { from: `/vehicle/${id}` } });
      return;
    }

    setBookingLoading(true);
    setError('');
    
    try {
      const response = await axios.post('http://localhost:5000/api/bookings', {
        vehicleId: id,
        startDate,
        endDate,
        totalPrice
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log('Booking response:', response.data);
      toast.success('Booking created! Redirecting to payment...');
      navigate(`/checkout/${response.data._id}`);
    } catch (error) {
      console.error('Booking error:', error);
      const errorMsg = error.response?.data?.message || 'Booking failed. Please try again.';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setBookingLoading(false);
    }
  };

  const getImageUrl = () => {
    if (!vehicle) return 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=800';
    if (vehicle.images?.vehiclePhoto) {
      return vehicle.images.vehiclePhoto.startsWith('http') 
        ? vehicle.images.vehiclePhoto 
        : `http://localhost:5000${vehicle.images.vehiclePhoto}`;
    }
    return 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=800';
  };

  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  if (loading) {
    return (
      <div className="loading-container">
        <Navbar />
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p style={{ marginTop: '1rem', color: '#6b7280' }}>Loading vehicle details...</p>
        </div>
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div className="container mt-16 text-center">
        <Navbar />
        <div className="global-glass-card p-6 inline-block mt-8 text-center text-error border-error">
          <AlertCircle className="mx-auto mb-4" size={48} />
          <h1 className="font-bold text-2xl mb-2">Vehicle Not Found</h1>
          <p className="mb-6">{error || 'The vehicle you are looking for does not exist.'}</p>
          <button onClick={() => navigate('/cars')} className="btn btn--primary">
            Browse Cars
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-page fade-in global-mesh-bg min-h-screen">
      <Navbar />
      <div className="container py-20">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 mb-6 hover:text-primary transition-fast">
          <ChevronLeft size={20} /> Back to Results
        </button>

        <div className="booking-page__layout lg:grid-cols-2 gap-12">
          {/* Left Column - Images */}
          <div className="flex flex-col gap-10">
            <div className="booking-page__gallery shadow-xl">
              <img
                className="booking-page__gallery-main"
                src={getImageUrl()}
                alt={`${vehicle.brand} ${vehicle.model}`}
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=800';
                }}
              />
            </div>
          </div>

          {/* Right Column - Details & Booking */}
          <div className="booking-page__info-panel">
            {/* Title & Rating */}
            <div className="flex-between mb-6">
              <div>
                <h1 className="font-heading font-bold text-2xl">{vehicle.brand} {vehicle.model}</h1>
                <div className="flex items-center gap-2 text-muted mt-1">
                  <p>{vehicle.year}</p>
                  <p>•</p>
                  <p className="uppercase">{vehicle.vehicleNumber}</p>
                </div>
              </div>
              <div className="bg-surface border-subtle border px-3 py-1 rounded-pill flex items-center gap-1 shadow-sm">
                <Star size={16} className="text-warning fill-current" />
                <span className="font-bold">4.8</span>
              </div>
            </div>
            
            <div className="mb-6 p-4 bg-site rounded-lg border border-subtle flex items-end gap-2">
              <span className="font-heading font-bold text-2xl text-primary">₹{vehicle.pricePerDay}</span>
              <span className="text-muted mb-1">per day</span>
            </div>

            {/* Specifications */}
            <div className="grid grid-cols-2 gap-6 mb-12">
              <div className="flex gap-4 items-center bg-surface p-5 rounded-xl border border-subtle shadow-md hover-scale transition-fast">
                <div className="bg-primary bg-opacity-10 p-3 rounded-lg"><Car size={24} className="text-primary" /></div>
                <div><p className="text-xs text-muted font-bold uppercase tracking-wider mb-1">Type</p><p className="font-bold text-lg capitalize">{vehicle.vehicleType}</p></div>
              </div>
              <div className="flex gap-4 items-center bg-surface p-5 rounded-xl border border-subtle shadow-md hover-scale transition-fast">
                <div className="bg-primary bg-opacity-10 p-3 rounded-lg"><Fuel size={24} className="text-primary" /></div>
                <div><p className="text-xs text-muted font-bold uppercase tracking-wider mb-1">Fuel</p><p className="font-bold text-lg">{vehicle.fuelType || 'Petrol'}</p></div>
              </div>
              <div className="flex gap-4 items-center bg-surface p-5 rounded-xl border border-subtle shadow-md hover-scale transition-fast">
                <div className="bg-primary bg-opacity-10 p-3 rounded-lg"><Settings size={24} className="text-primary" /></div>
                <div><p className="text-xs text-muted font-bold uppercase tracking-wider mb-1">Transmission</p><p className="font-bold text-lg">{vehicle.transmission || 'Manual'}</p></div>
              </div>
              <div className="flex gap-4 items-center bg-surface p-5 rounded-xl border border-subtle shadow-md hover-scale transition-fast">
                <div className="bg-primary bg-opacity-10 p-3 rounded-lg"><Users size={24} className="text-primary" /></div>
                <div><p className="text-xs text-muted font-bold uppercase tracking-wider mb-1">Seats</p><p className="font-bold text-lg">{vehicle.seats} seats</p></div>
              </div>
            </div>

            {/* Map Section - Pickup Location */}
            <div className="mb-8 p-4 bg-site rounded-lg border border-subtle">
              <div className="flex gap-2 items-center mb-2">
                <MapPin size={18} className="text-primary" />
                <h3 className="font-bold">Pickup Location</h3>
              </div>
              <p className="text-muted text-sm mb-4">{vehicleLocation.address}</p>
              
              {locationError && (
                <div className="flex items-center gap-2 text-error text-sm mb-4">
                  <AlertCircle size={14} />
                  <span>{locationError}</span>
                </div>
              )}
              
              <MapContainer
                center={[vehicleLocation.lat, vehicleLocation.lng]}
                zoom={14}
                style={{ height: '300px', width: '100%', borderRadius: '8px' }}
                className="location-map shadow-sm z-0 relative"
                key={`${vehicleLocation.lat}-${vehicleLocation.lng}`}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
                />
                
                <Marker position={[vehicleLocation.lat, vehicleLocation.lng]} icon={pickupIcon}>
                  <Popup>
                    <strong>Pickup Location</strong><br />
                    {vehicleLocation.address}
                  </Popup>
                </Marker>
                
                {userLocation && (
                  <Marker position={[userLocation.lat, userLocation.lng]}>
                    <Popup>
                      <strong>Your Location</strong><br />
                      You are here
                    </Popup>
                  </Marker>
                )}
                
                {userLocation && <DistanceCalculator userLocation={userLocation} vehicleLocation={vehicleLocation} />}
              </MapContainer>
            </div>

            {/* Booking Form */}
            <div className="global-glass-card p-10 mb-12 border-primary border-opacity-30">
              <h2 className="font-heading font-bold text-2xl flex gap-3 items-center mb-8">
                <Calendar size={24} className="text-primary" />
                Book This Vehicle
              </h2>
              
              <div className="grid grid-cols-2 gap-8 mb-8">
                <div className="booking-page__form-group">
                  <label className="text-xs font-bold text-muted uppercase tracking-wider block mb-3">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    min={getMinDate()}
                    className="booking-page__input py-4 glow-on-focus shadow-sm"
                    required
                  />
                </div>
                
                <div className="booking-page__form-group">
                  <label className="text-xs font-bold text-muted uppercase tracking-wider block mb-3">End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    min={startDate || getMinDate()}
                    className="booking-page__input py-4 glow-on-focus shadow-sm"
                    required
                  />
                </div>
              </div>

              {days > 0 && (
                <div className="bg-site bg-opacity-50 p-6 rounded-xl border border-subtle mb-8 shadow-sm">
                  <div className="flex-between mb-4 pb-4 border-b border-subtle">
                    <span className="text-muted">₹{vehicle.pricePerDay} × {days} day{days > 1 ? 's' : ''}</span>
                    <span className="font-bold text-main text-lg">₹{vehicle.pricePerDay * days}</span>
                  </div>
                  <div className="flex-between">
                    <span className="font-bold text-xl">Total Amount</span>
                    <span className="text-gradient font-bold text-3xl">₹{totalPrice}</span>
                  </div>
                </div>
              )}

              <button
                onClick={handleBooking}
                disabled={bookingLoading || !startDate || !endDate}
                className="btn btn--primary btn--full flex gap-3 justify-center py-5 text-xl hover-scale shadow-lg"
              >
                {bookingLoading ? (
                  <>Processing...</>
                ) : (
                  <>
                    <CreditCard size={24} />
                    <span>Confirm & Pay ₹{totalPrice || vehicle.pricePerDay}</span>
                  </>
                )}
              </button>
            </div>

            {/* Features */}
            <div className="flex flex-col gap-2 mt-6">
              <div className="flex gap-2 items-center text-sm text-muted">
                <Shield size={16} className="text-success" />
                <span>Insurance Included</span>
              </div>
              <div className="flex gap-2 items-center text-sm text-muted">
                <CheckCircle size={16} className="text-success" />
                <span>24/7 Support</span>
              </div>
              <div className="flex gap-2 items-center text-sm text-muted">
                <Clock size={16} className="text-success" />
                <span>Free Cancellation</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}