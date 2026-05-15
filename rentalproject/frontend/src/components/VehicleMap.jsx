import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Custom car icon (Blue)
const carIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Custom bike icon (Green)
const bikeIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Component to center map on user's location
function LocationFinder() {
  const map = useMap();
  
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          map.setView([latitude, longitude], 13);
        },
        (error) => {
          console.log("Geolocation error:", error);
          // Default to Bangalore if location not available
          map.setView([12.9716, 77.5946], 12);
        }
      );
    } else {
      map.setView([12.9716, 77.5946], 12);
    }
  }, [map]);
  
  return null;
}

export default function VehicleMap() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/vehicles');
      // Use actual coordinates from DB if present, otherwise fallback to random
      const vehiclesWithCoords = response.data.map(vehicle => ({
        ...vehicle,
        coordinates: (vehicle.lat && vehicle.lng) ? { lat: vehicle.lat, lng: vehicle.lng } : (vehicle.coordinates || getRandomCoordinates())
      }));
      setVehicles(vehiclesWithCoords);
    } catch (error) {
      console.error('Error fetching vehicles:', error);
    } finally {
      setLoading(false);
    }
  };

  // Temporary random coordinates for demo
  const getRandomCoordinates = () => {
    const centerLat = 12.9716;
    const centerLng = 77.5946;
    const radius = 0.05;
    return {
      lat: centerLat + (Math.random() - 0.5) * radius,
      lng: centerLng + (Math.random() - 0.5) * radius
    };
  };

  const getVehicleIcon = (type) => {
    return type === 'car' ? carIcon : bikeIcon;
  };

  const getImageUrl = (vehicle) => {
    if (vehicle.images?.vehiclePhoto) {
      return vehicle.images.vehiclePhoto.startsWith('http') 
        ? vehicle.images.vehiclePhoto 
        : `http://localhost:5000${vehicle.images.vehiclePhoto}`;
    }
    return 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=200';
  };

  const handleViewDetails = (vehicleId) => {
    navigate(`/vehicle/${vehicleId}`);
  };

  if (loading) {
    return (
      <div className="map-loading">
        <div className="spinner"></div>
        <p>Loading vehicles on map...</p>
      </div>
    );
  }

  return (
    <div className="container mt-8 mb-8">
      <div className="text-center mb-6">
        <h3 className="font-heading font-bold text-2xl mb-2">🗺️ Find Vehicles Near You</h3>
        <p className="text-muted">Click on any marker to see vehicle details</p>
      </div>
      
      <MapContainer
        center={[12.9716, 77.5946]}
        zoom={12}
        style={{ height: '500px', width: '100%', borderRadius: '16px' }}
        className="vehicle-map z-0 relative"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        
        <LocationFinder />
        
        {vehicles.map((vehicle) => (
          <Marker
            key={vehicle._id}
            position={[vehicle.coordinates.lat, vehicle.coordinates.lng]}
            icon={getVehicleIcon(vehicle.vehicleType)}
          >
            <Popup>
              <div className="text-center">
                <img 
                  src={getImageUrl(vehicle)} 
                  alt={vehicle.model}
                  className="w-full h-24 object-cover rounded-md mb-2"
                />
                <h4 className="font-bold">{vehicle.brand} {vehicle.model}</h4>
                <p className="font-bold text-primary mb-2">₹{vehicle.pricePerDay}/day</p>
                <button 
                  onClick={() => handleViewDetails(vehicle._id)}
                  className="text-primary hover:underline text-sm font-semibold block w-full"
                >
                  View Details &rarr;
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      
      {/* Selected Vehicle Sidebar */}
      {selectedVehicle && (
        <div className="global-glass-card absolute bottom-4 left-4 right-4 md:right-auto md:w-80 p-6 z-50">
          <button 
            className="absolute top-2 right-2 text-muted hover:text-error"
            onClick={() => setSelectedVehicle(null)}
          >
            ✕
          </button>
          <img 
            src={getImageUrl(selectedVehicle)} 
            alt={selectedVehicle.model}
            className="w-full h-32 object-cover rounded-lg mb-4"
          />
          <h3 className="font-heading font-bold text-xl">{selectedVehicle.brand} {selectedVehicle.model}</h3>
          <p className="text-muted text-sm">{selectedVehicle.year} • {selectedVehicle.vehicleNumber}</p>
          <p className="text-primary font-bold text-lg mt-2 mb-4">₹{selectedVehicle.pricePerDay} <span className="text-muted text-sm font-normal">/day</span></p>
          <div className="grid grid-cols-2 gap-2 text-xs text-muted mb-4">
            <span>{selectedVehicle.vehicleType === 'car' ? '🚗 Car' : '🏍️ Bike'}</span>
            <span>⚡ {selectedVehicle.fuelType || 'Petrol'}</span>
            <span>👥 {selectedVehicle.seats} seats</span>
            <span>⚙️ {selectedVehicle.transmission || 'Manual'}</span>
          </div>
          <button 
            onClick={() => handleViewDetails(selectedVehicle._id)}
            className="btn btn--primary w-full"
          >
            Book Now &rarr;
          </button>
        </div>
      )}
    </div>
  );
}