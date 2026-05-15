import { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import VehicleCard from '../components/VehicleCard';
import SkeletonCard from '../components/SkeletonCard';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, SlidersHorizontal, ChevronDown, X, MapPin, Loader2, Navigation } from 'lucide-react';
import { calcDistance } from '../utils/geo';

export default function Cars() {
  const [vehicles, setVehicles] = useState([]);
  const [filteredVehicles, setFilteredVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('price_asc');
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({ minPrice:'', maxPrice:'', brand:'' });
  const [userLocation, setUserLocation] = useState(null);
  const [nearMeActive, setNearMeActive] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [drivingDistances, setDrivingDistances] = useState({});

  useEffect(() => {
    // Silently try to get location in background for sort dropdown
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => {}, // silent fail
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }
    fetchVehicles();
  }, []);

  const handleNearMeToggle = () => {
    if (nearMeActive) {
      setNearMeActive(false);
      setLocationError('');
      return;
    }
    if (userLocation) {
      setNearMeActive(true);
      return;
    }
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      return;
    }
    setLocationLoading(true);
    setLocationError('');
    navigator.geolocation.getCurrentPosition(
      pos => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocationLoading(false);
        setNearMeActive(true);
      },
      err => {
        setLocationLoading(false);
        setLocationError('Location access denied. Please allow location in your browser settings.');
        console.error('Geolocation:', err);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const fetchVehicles = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/vehicles?type=car');
      setVehicles(data); setFilteredVehicles(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  // Pre-calculate exact driving distances using OSRM
  useEffect(() => {
    if (userLocation && vehicles.length > 0) {
      const fetchExactDistances = async () => {
        try {
          const coords = [`${userLocation.lng},${userLocation.lat}`];
          const vehicleIds = [];
          
          vehicles.forEach(v => {
            if (v.lng && v.lat) {
              coords.push(`${v.lng},${v.lat}`);
              vehicleIds.push(v._id);
            }
          });
          
          if (coords.length === 1) return;
          
          // OSRM handles up to 100 coordinates easily
          const url = `https://router.project-osrm.org/table/v1/driving/${coords.join(';')}?sources=0&annotations=distance`;
          const res = await axios.get(url);
          
          if (res.data && res.data.distances && res.data.distances[0]) {
            const distArray = res.data.distances[0];
            const newDistMap = {};
            vehicleIds.forEach((id, idx) => {
              // distArray[0] is source to source (0)
              // distArray[idx + 1] is source to vehicle
              if (distArray[idx + 1] !== null) {
                newDistMap[id] = distArray[idx + 1] / 1000; // convert meters to km
              }
            });
            setDrivingDistances(newDistMap);
          }
        } catch (err) {
          console.error("OSRM exact routing failed", err);
        }
      };
      fetchExactDistances();
    }
  }, [userLocation, vehicles]);

  useEffect(() => {
    let result = [...vehicles];
    
    // Helper to get distance: prefer exact driving distance, fallback to straight line
    const getDist = (v) => drivingDistances[v._id] !== undefined ? drivingDistances[v._id] : calcDistance(userLocation?.lat, userLocation?.lng, v.lat, v.lng);
    
    if (nearMeActive && userLocation) {
      result = result.filter(v => getDist(v) <= 15);
      result.sort((a,b) => getDist(a) - getDist(b));
    } else {
      if (searchTerm) result = result.filter(v => v.brand?.toLowerCase().includes(searchTerm.toLowerCase()) || v.model?.toLowerCase().includes(searchTerm.toLowerCase()));
      if (filters.minPrice) result = result.filter(v => v.pricePerDay >= +filters.minPrice);
      if (filters.maxPrice) result = result.filter(v => v.pricePerDay <= +filters.maxPrice);
      if (filters.brand) result = result.filter(v => v.brand?.toLowerCase() === filters.brand.toLowerCase());
      if (sort === 'price_asc') result.sort((a,b) => a.pricePerDay - b.pricePerDay);
      else if (sort === 'price_desc') result.sort((a,b) => b.pricePerDay - a.pricePerDay);
      else if (sort === 'name_asc') result.sort((a,b) => `${a.brand} ${a.model}`.localeCompare(`${b.brand} ${b.model}`));
      else if (sort === 'distance_asc' && userLocation) {
        result = result.filter(v => getDist(v) <= 15);
        result.sort((a,b) => getDist(a) - getDist(b));
      }
    }
    setFilteredVehicles(result);
  }, [vehicles, searchTerm, filters, sort, userLocation, nearMeActive, drivingDistances]);

  const uniqueBrands = [...new Set(vehicles.map(v => v.brand).filter(Boolean))];
  const clearAll = () => { setSearchTerm(''); setFilters({ minPrice:'', maxPrice:'', brand:'' }); setSort('price_asc'); setNearMeActive(false); setLocationError(''); };

  const searchBarStyle = {
    flex:1, minWidth:'200px',
    display:'flex', alignItems:'center', gap:'0.625rem',
    background:'rgba(196,164,132,0.06)',
    border:'1px solid rgba(196,164,132,0.18)',
    borderRadius:'var(--r-pill)',
    padding:'0.6rem 1.1rem',
  };

  return (
    <div className="cars-page">
      <Navbar />
      <div className="container py-12">

        {/* Page header */}
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} style={{ marginBottom:'2.5rem' }}>
          <p style={{ fontFamily:'var(--font-body)', fontSize:'0.65rem', fontWeight:500, letterSpacing:'0.2em', textTransform:'uppercase', color:'var(--clr-gold)', marginBottom:'0.875rem', display:'flex', alignItems:'center', gap:'0.75rem' }}>
            <span style={{ display:'inline-block', width:'28px', height:'1px', background:'var(--clr-gold)', opacity:0.5 }} />
            Fleet Collection
          </p>
          <h1 style={{ fontFamily:'var(--font-head)', fontSize:'clamp(2rem, 3.5vw, 3rem)', fontWeight:400, fontStyle:'italic', letterSpacing:'0.01em', marginBottom:'0.5rem' }}>
            Explore Cars
          </h1>
          <p style={{ color:'var(--clr-text-dark2)', fontSize:'0.875rem', letterSpacing:'0.04em' }}>
            Find your perfect ride — from economy to luxury
          </p>
        </motion.div>

        {/* Near Me Banner */}
        <AnimatePresence>
          {nearMeActive && (
            <motion.div
              key="near-me-banner"
              initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-10 }}
              style={{
                display:'flex', alignItems:'center', gap:'0.75rem',
                background:'linear-gradient(135deg, rgba(196,164,132,0.12), rgba(196,164,132,0.06))',
                border:'1px solid rgba(196,164,132,0.3)',
                borderRadius:'12px', padding:'0.85rem 1.25rem',
                marginBottom:'1rem',
              }}
            >
              <Navigation size={15} style={{ color:'var(--clr-gold)', flexShrink:0 }} />
              <span style={{ fontSize:'0.82rem', color:'var(--clr-text-dark)', fontFamily:'var(--font-body)', flex:1 }}>
                Showing cars within <strong style={{ color:'var(--clr-gold)' }}>15 km</strong> of your location
              </span>
              <button onClick={() => { setNearMeActive(false); setLocationError(''); }}
                style={{ color:'var(--clr-text-dark3)', lineHeight:0, padding:'0.2rem' }}>
                <X size={13}/>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Location Error */}
        <AnimatePresence>
          {locationError && (
            <motion.div
              key="loc-error"
              initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-10 }}
              style={{
                display:'flex', alignItems:'center', gap:'0.75rem',
                background:'rgba(220,60,60,0.08)', border:'1px solid rgba(220,60,60,0.25)',
                borderRadius:'12px', padding:'0.85rem 1.25rem', marginBottom:'1rem',
              }}
            >
              <MapPin size={15} style={{ color:'#e05555', flexShrink:0 }} />
              <span style={{ fontSize:'0.82rem', color:'#e05555', flex:1 }}>{locationError}</span>
              <button onClick={() => setLocationError('')} style={{ color:'#e05555', lineHeight:0 }}><X size={13}/></button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search + filter bar */}
        <div className="global-glass-card" style={{ padding:'1.25rem 1.5rem', marginBottom:'2rem', display:'flex', flexDirection:'column', gap:'1rem' }}>
          <div style={{ display:'flex', gap:'0.75rem', flexWrap:'wrap', alignItems:'center' }}>
            <div style={searchBarStyle}>
              <Search size={14} style={{ color:'var(--clr-gold)', flexShrink:0 }} />
              <input
                type="text" placeholder="Search brand or model..." value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{ flex:1, background:'none', border:'none', outline:'none', color:'var(--clr-text-dark)', fontSize:'0.875rem', fontFamily:'var(--font-body)' }}
                autoComplete="off"
              />
              {searchTerm && <button onClick={() => setSearchTerm('')} style={{ color:'var(--clr-text-dark3)', lineHeight:0 }}><X size={13}/></button>}
            </div>

            {/* Near Me Button */}
            <button
              onClick={handleNearMeToggle}
              disabled={locationLoading}
              className={nearMeActive ? 'btn btn--primary' : 'btn btn--secondary'}
              style={{
                flexShrink:0, gap:'0.5rem', display:'flex', alignItems:'center',
                ...(nearMeActive ? { boxShadow:'0 0 16px rgba(196,164,132,0.35)' } : {}),
                opacity: locationLoading ? 0.7 : 1,
                transition:'all 0.2s ease',
              }}
            >
              {locationLoading
                ? <><Loader2 size={14} style={{ animation:'spin 1s linear infinite' }}/> Locating...</>
                : <><MapPin size={14}/> {nearMeActive ? 'Near Me ✓' : 'Cars Near Me'}</>
              }
            </button>

            <div style={{ position:'relative', flexShrink:0 }}>
              <select value={sort} onChange={e => setSort(e.target.value)} className="listing-page__select" style={{ paddingRight:'2.25rem' }}>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name_asc">Name: A to Z</option>
                {userLocation && <option value="distance_asc">Distance: Near Me (15 km)</option>}
              </select>
              <ChevronDown size={13} style={{ position:'absolute', right:'0.75rem', top:'50%', transform:'translateY(-50%)', color:'var(--clr-text-dark2)', pointerEvents:'none' }} />
            </div>

            <button onClick={() => setShowFilters(!showFilters)} className={`btn ${showFilters ? 'btn--primary' : 'btn--secondary'}`} style={{ flexShrink:0, gap:'0.5rem' }}>
              <SlidersHorizontal size={14}/> Filters
            </button>
          </div>

          {showFilters && (
            <motion.div initial={{ opacity:0, height:0 }} animate={{ opacity:1, height:'auto' }}
              style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(160px, 1fr))', gap:'1rem', paddingTop:'1rem', borderTop:'1px solid rgba(196,164,132,0.08)' }}
            >
              {[
                { label:'Min Price (₹/day)', key:'minPrice', placeholder:'0' },
                { label:'Max Price (₹/day)', key:'maxPrice', placeholder:'Any' },
              ].map(f => (
                <div key={f.key} style={{ display:'flex', flexDirection:'column', gap:'0.375rem' }}>
                  <label style={{ fontSize:'0.65rem', fontWeight:500, color:'var(--clr-text-dark3)', textTransform:'uppercase', letterSpacing:'0.1em' }}>{f.label}</label>
                  <input type="number" placeholder={f.placeholder} value={filters[f.key]} onChange={e => setFilters({...filters, [f.key]:e.target.value})} className="listing-page__select" style={{ width:'100%' }} />
                </div>
              ))}
              <div style={{ display:'flex', flexDirection:'column', gap:'0.375rem' }}>
                <label style={{ fontSize:'0.65rem', fontWeight:500, color:'var(--clr-text-dark3)', textTransform:'uppercase', letterSpacing:'0.1em' }}>Brand</label>
                <div style={{ position:'relative' }}>
                  <select value={filters.brand} onChange={e => setFilters({...filters, brand:e.target.value})} className="listing-page__select" style={{ width:'100%', paddingRight:'2.25rem' }}>
                    <option value="">All Brands</option>
                    {uniqueBrands.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                  <ChevronDown size={12} style={{ position:'absolute', right:'0.75rem', top:'50%', transform:'translateY(-50%)', pointerEvents:'none', color:'var(--clr-text-dark2)' }} />
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Results bar */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
          <p style={{ color:'var(--clr-text-dark2)', fontSize:'0.85rem', letterSpacing:'0.04em' }}>
            <span style={{ fontFamily:'var(--font-head)', fontSize:'1.1rem', fontStyle:'italic', color:'var(--clr-gold)' }}>{filteredVehicles.length}</span>{' '}
            {filteredVehicles.length === 1 ? 'car' : 'cars'} found
          </p>
          {(searchTerm || filters.minPrice || filters.maxPrice || filters.brand) && (
            <button onClick={clearAll} style={{ fontSize:'0.75rem', color:'var(--clr-gold)', fontWeight:500, letterSpacing:'0.06em', display:'flex', alignItems:'center', gap:'0.3rem' }}>
              <X size={12}/> Clear filters
            </button>
          )}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="listing-page__grid">{Array.from({length:8}).map((_,i) => <SkeletonCard key={i}/>)}</div>
        ) : filteredVehicles.length === 0 ? (
          <div style={{ textAlign:'center', padding:'5rem 2rem', background:'rgba(15,42,37,0.4)', borderRadius:'24px', border:'1px dashed rgba(196,164,132,0.15)' }}>
            <div style={{ fontFamily:'var(--font-head)', fontSize:'3rem', color:'var(--clr-gold)', opacity:0.4, marginBottom:'1rem' }}>
              {nearMeActive ? '📍' : '✦'}
            </div>
            <h3 style={{ fontFamily:'var(--font-head)', fontSize:'1.5rem', fontStyle:'italic', marginBottom:'0.5rem' }}>
              {nearMeActive ? 'No cars within 15 km' : 'No cars found'}
            </h3>
            <p style={{ color:'var(--clr-text-dark2)', marginBottom:'1.5rem', fontSize:'0.875rem' }}>
              {nearMeActive
                ? 'There are no available cars within a 15 km radius of your location.'
                : 'Try adjusting your search or filters.'}
            </p>
            <button onClick={clearAll} className="btn btn--primary">
              {nearMeActive ? 'Show all cars' : 'Clear all filters'}
            </button>
          </div>
        ) : (
          <div className="listing-page__grid">
            {filteredVehicles.map((vehicle, idx) => (
              <motion.div key={vehicle._id} initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:idx * 0.04 }}>
                <VehicleCard vehicle={vehicle} userLocation={userLocation} exactDistance={drivingDistances[vehicle._id]} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}