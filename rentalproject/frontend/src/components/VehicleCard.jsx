import { Link } from 'react-router-dom';
import { MapPin, Zap, Users, ArrowRight } from 'lucide-react';
import { calcDistance } from '../utils/geo';

export default function VehicleCard({ vehicle, userLocation, exactDistance }) {
  const getDistance = () => {
    if (exactDistance !== undefined) return exactDistance.toFixed(1);
    if (!userLocation || !vehicle.lat || !vehicle.lng) return null;
    return calcDistance(userLocation.lat, userLocation.lng, vehicle.lat, vehicle.lng).toFixed(1);
  };

  const getImageUrl = () => {
    if (vehicle.images?.vehiclePhoto) {
      return vehicle.images.vehiclePhoto.startsWith('http')
        ? vehicle.images.vehiclePhoto
        : `http://localhost:5000${vehicle.images.vehiclePhoto}`;
    }
    return 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=600&q=80';
  };

  const dist = getDistance();
  const isCar = vehicle.vehicleType === 'car';

  return (
    <Link to={`/vehicle/${vehicle._id}`} className="vehicle-card slide-up" style={{ textDecoration:'none' }}>
      {/* Image */}
      <div className="vehicle-card__image-container">
        <img
          src={getImageUrl()}
          alt={`${vehicle.brand} ${vehicle.model}`}
          className="vehicle-card__image"
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=600&q=80'; }}
        />
        {/* Gradient */}
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(10,33,29,0.6) 0%, transparent 50%)', pointerEvents:'none' }} />

        {/* Year badge */}
        <div className="vehicle-card__badge">{vehicle.year}</div>

        {/* Type pill */}
        <div style={{ position:'absolute', bottom:'0.875rem', left:'0.875rem', background: isCar ? 'rgba(10,33,29,0.85)' : 'rgba(15,42,37,0.9)', backdropFilter:'blur(8px)', color:'var(--clr-gold-light)', padding:'0.2rem 0.75rem', borderRadius:'var(--r-pill)', fontSize:'0.68rem', fontWeight:500, letterSpacing:'0.08em', textTransform:'uppercase', border:'1px solid rgba(196,164,132,0.25)' }}>
          {isCar ? 'Car' : 'Bike'}
        </div>
      </div>

      {/* Content */}
      <div className="vehicle-card__content">
        <h3 className="vehicle-card__title">{vehicle.brand} {vehicle.model}</h3>

        <div className="vehicle-card__location">
          <MapPin size={12} style={{ color:'var(--clr-gold)', flexShrink:0 }} />
          <span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
            {dist ? `${dist} km · ` : ''}{vehicle.address || 'Location not available'}
          </span>
        </div>

        {/* Spec pills */}
        <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap', marginBottom:'1rem' }}>
          <span style={{ display:'inline-flex', alignItems:'center', gap:'0.3rem', background:'rgba(196,164,132,0.07)', border:'1px solid rgba(196,164,132,0.15)', borderRadius:'var(--r-pill)', padding:'0.18rem 0.65rem', fontSize:'0.7rem', color:'var(--clr-text-dark2)', fontWeight:500, letterSpacing:'0.04em' }}>
            <Zap size={10} style={{ color:'var(--clr-gold)' }} /> {vehicle.fuelType || 'Petrol'}
          </span>
          {vehicle.seats && (
            <span style={{ display:'inline-flex', alignItems:'center', gap:'0.3rem', background:'rgba(196,164,132,0.07)', border:'1px solid rgba(196,164,132,0.15)', borderRadius:'var(--r-pill)', padding:'0.18rem 0.65rem', fontSize:'0.7rem', color:'var(--clr-text-dark2)', fontWeight:500, letterSpacing:'0.04em' }}>
              <Users size={10} style={{ color:'var(--clr-gold)' }} /> {vehicle.seats} seats
            </span>
          )}
        </div>

        <div className="vehicle-card__details">
          <div>
            <span className="vehicle-card__price">₹{vehicle.pricePerDay?.toLocaleString()}</span>
            <span className="vehicle-card__price-unit"> /day</span>
          </div>
          <span style={{ display:'inline-flex', alignItems:'center', gap:'0.3rem', fontSize:'0.75rem', fontWeight:500, letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--clr-gold-light)', transition:'gap 0.2s' }}>
            Rent <ArrowRight size={12} />
          </span>
        </div>
      </div>
    </Link>
  );
}