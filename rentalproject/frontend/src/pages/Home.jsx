import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { ArrowRight, Star, Clock, Shield, ChevronRight } from 'lucide-react';

const stats = [
  { value: '500+', label: 'Premium Vehicles' },
  { value: '10k+', label: 'Happy Customers' },
  { value: '24/7', label: 'Support' },
  { value: '50+', label: 'City Locations' },
];

const features = [
  {
    icon: <Star size={22} />,
    title: 'Top Rated Fleet',
    desc: 'A curated selection of well-maintained, thoroughly inspected vehicles for every journey.',
  },
  {
    icon: <Clock size={22} />,
    title: 'Flexible Booking',
    desc: 'Hourly, daily, or weekly — rent entirely on your own schedule and terms.',
  },
  {
    icon: <Shield size={22} />,
    title: 'Fully Insured',
    desc: 'Every rental comes with comprehensive coverage included at no extra cost.',
  },
];

const galleryItems = [
  { src: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=700&q=80&auto=format&fit=crop', label: 'BMW 5 Series', tag: 'Car', to: '/cars' },
  { src: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=700&q=80&auto=format&fit=crop', label: 'Kawasaki Ninja', tag: 'Bike', to: '/bikes' },
  { src: 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=700&q=80&auto=format&fit=crop', label: 'Audi A6', tag: 'Car', to: '/cars' },
  { src: 'https://images.unsplash.com/photo-1558981359-219d6364c9c8?w=700&q=80&auto=format&fit=crop', label: 'Royal Enfield', tag: 'Bike', to: '/bikes' },
  { src: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=700&q=80&auto=format&fit=crop', label: 'Mercedes C-Class', tag: 'Car', to: '/cars' },
  { src: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=700&q=80&auto=format&fit=crop', label: 'Yamaha R15', tag: 'Bike', to: '/bikes' },
  { src: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=700&q=80&auto=format&fit=crop', label: 'Toyota Fortuner', tag: 'Car', to: '/cars' },
];

export default function Home() {
  return (
    <div className="home-page">
      <Navbar />

      {/* ═══════════════════════════════
          HERO — Full-bleed background photo
          (like Zoomcar / Revv hero)
      ═══════════════════════════════ */}
      <section
        className="home-page__hero"
        style={{ position: 'relative', overflow: 'hidden' }}
      >
        {/* Background photo */}
        <div
          style={{
            position: 'absolute', inset: 0, zIndex: 0,
            backgroundImage: "url('https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1800&q=85&auto=format&fit=crop')",
            backgroundSize: 'cover',
            backgroundPosition: 'center 40%',
            filter: 'brightness(0.22) saturate(0.55)',
          }}
        />

        {/* Gradient vignette on top of photo */}
        <div style={{
          position: 'absolute', inset: 0, zIndex: 1,
          background: 'radial-gradient(ellipse at center, transparent 30%, rgba(10,26,24,0.7) 100%)',
        }} />

        {/* Top gold rule */}
        <div style={{ position: 'absolute', top: 0, left: '10%', right: '10%', height: '1px', background: 'linear-gradient(to right, transparent, rgba(196,164,132,0.5), transparent)', zIndex: 2 }} />

        <div className="container" style={{ position: 'relative', zIndex: 3 }}>
          <div style={{ maxWidth: '820px', margin: '0 auto', textAlign: 'center' }}>
            <p className="fade-in" style={{ fontFamily: 'var(--font-body)', fontSize: '0.7rem', fontWeight: 500, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--clr-gold)', marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
              <span style={{ display: 'inline-block', width: '40px', height: '1px', background: 'var(--clr-gold)', opacity: 0.5 }} />
              India's Premium Rental Platform
              <span style={{ display: 'inline-block', width: '40px', height: '1px', background: 'var(--clr-gold)', opacity: 0.5 }} />
            </p>

            <h1 className="home-page__title slide-up">
              Drive the <em style={{ color: 'var(--clr-gold)' }}>extraordinary</em>
            </h1>

            <p className="home-page__subtitle slide-up delay-100">
              Premium wheel rentals for every journey. Discover freedom on the road with our curated collection of luxury cars and sport bikes.
            </p>

            <div className="flex gap-4 justify-center flex-wrap slide-up delay-200">
              <Link to="/cars" className="btn btn--primary" style={{ padding: '0.9rem 2.5rem', fontSize: '0.8rem' }}>
                Explore Cars <ArrowRight size={15} />
              </Link>
              <Link to="/bikes" className="btn btn--secondary" style={{ padding: '0.9rem 2.5rem', fontSize: '0.8rem' }}>
                Explore Bikes
              </Link>
            </div>
          </div>
        </div>

        <div style={{ position: 'absolute', bottom: 0, left: '10%', right: '10%', height: '1px', background: 'linear-gradient(to right, transparent, rgba(196,164,132,0.4), transparent)', zIndex: 2 }} />
      </section>

      {/* ═══════════════════════════════
          STATS BAR
      ═══════════════════════════════ */}
      <section style={{ padding: '4rem 0', borderBottom: '1px solid rgba(196,164,132,0.08)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px,1fr))', gap: '2rem', textAlign: 'center' }}>
            {stats.map((s, i) => (
              <div key={s.label} className={`fade-in delay-${(i + 1) * 100}`}>
                <div style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(2.2rem,4vw,3rem)', fontWeight: 600, fontStyle: 'italic', color: 'var(--clr-gold)', lineHeight: 1, marginBottom: '0.5rem' }}>
                  {s.value}
                </div>
                <div style={{ fontSize: '0.7rem', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--clr-text-dark2)' }}>
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════
          BROWSE BY CATEGORY
          Two tall image cards (Cars | Bikes)
          Reference: Zoomcar / Drivezy category layout
      ═══════════════════════════════ */}
      <section style={{ padding: '7rem 0' }}>
        <div className="container">
          {/* Section heading */}
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.7rem', fontWeight: 500, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--clr-gold)', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.875rem' }}>
              <span style={{ display: 'inline-block', width: '32px', height: '1px', background: 'var(--clr-gold)', opacity: 0.5 }} />
              Browse by Category
              <span style={{ display: 'inline-block', width: '32px', height: '1px', background: 'var(--clr-gold)', opacity: 0.5 }} />
            </p>
            <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(2rem,3.5vw,3rem)', fontWeight: 400, fontStyle: 'italic', marginBottom: '0.75rem' }}>
              Cars &amp; Bikes
            </h2>
            <p style={{ color: 'var(--clr-text-dark2)', maxWidth: '420px', margin: '0 auto', fontSize: '0.875rem', lineHeight: 1.8, letterSpacing: '0.02em' }}>
              Choose your ride — comfort of a car or the thrill of a bike.
            </p>
          </div>

          {/* Two-column category cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px,1fr))', gap: '1.75rem' }}>

            {/* ── Cars card ── */}
            <Link
              to="/cars"
              style={{ textDecoration: 'none', display: 'block', position: 'relative', borderRadius: '24px', overflow: 'hidden', height: '520px' }}
              onMouseEnter={e => {
                e.currentTarget.querySelector('.cimg-car').style.transform = 'scale(1.07)';
                e.currentTarget.querySelector('.covl-car').style.background = 'linear-gradient(to top, rgba(4,16,14,0.96) 0%, rgba(4,16,14,0.4) 55%, transparent 100%)';
                e.currentTarget.querySelector('.cbtn-car').style.background = 'rgba(196,164,132,0.28)';
              }}
              onMouseLeave={e => {
                e.currentTarget.querySelector('.cimg-car').style.transform = 'scale(1)';
                e.currentTarget.querySelector('.covl-car').style.background = 'linear-gradient(to top, rgba(4,16,14,0.88) 0%, rgba(4,16,14,0.15) 55%, transparent 100%)';
                e.currentTarget.querySelector('.cbtn-car').style.background = 'rgba(196,164,132,0.12)';
              }}
            >
              <img
                className="cimg-car"
                src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=900&q=85&auto=format&fit=crop"
                alt="Luxury Cars"
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'transform 0.65s cubic-bezier(0.25,0.46,0.45,0.94)' }}
              />
              {/* Gradient overlay */}
              <div className="covl-car" style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(4,16,14,0.88) 0%, rgba(4,16,14,0.15) 55%, transparent 100%)', transition: 'background 0.4s ease' }} />
              {/* Gold border */}
              <div style={{ position: 'absolute', inset: 0, borderRadius: '24px', border: '1px solid rgba(196,164,132,0.18)', pointerEvents: 'none' }} />
              {/* Content */}
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '2.25rem 2.5rem' }}>
                <p style={{ fontSize: '0.62rem', fontWeight: 500, letterSpacing: '0.22em', textTransform: 'uppercase', color: 'var(--clr-gold)', marginBottom: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ display: 'inline-block', width: '18px', height: '1px', background: 'var(--clr-gold)' }} />
                  Four Wheels
                </p>
                <h3 style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(1.9rem,3vw,2.75rem)', fontWeight: 400, fontStyle: 'italic', color: '#fff', marginBottom: '0.9rem', lineHeight: 1.1 }}>
                  Explore Cars
                </h3>
                <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.85rem', lineHeight: 1.7, marginBottom: '1.5rem', maxWidth: '300px' }}>
                  Hatchbacks to luxury SUVs — comfort, style, and space for every journey.
                </p>
                <span className="cbtn-car" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(196,164,132,0.12)', border: '1px solid rgba(196,164,132,0.35)', borderRadius: 'var(--r-pill)', padding: '0.65rem 1.6rem', fontSize: '0.73rem', fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--clr-gold-light)', backdropFilter: 'blur(8px)', transition: 'background 0.3s ease' }}>
                  Browse Cars <ArrowRight size={13} />
                </span>
              </div>
            </Link>

            {/* ── Bikes card ── */}
            <Link
              to="/bikes"
              style={{ textDecoration: 'none', display: 'block', position: 'relative', borderRadius: '24px', overflow: 'hidden', height: '520px' }}
              onMouseEnter={e => {
                e.currentTarget.querySelector('.cimg-bike').style.transform = 'scale(1.07)';
                e.currentTarget.querySelector('.covl-bike').style.background = 'linear-gradient(to top, rgba(4,16,14,0.96) 0%, rgba(4,16,14,0.4) 55%, transparent 100%)';
                e.currentTarget.querySelector('.cbtn-bike').style.background = 'rgba(196,164,132,0.28)';
              }}
              onMouseLeave={e => {
                e.currentTarget.querySelector('.cimg-bike').style.transform = 'scale(1)';
                e.currentTarget.querySelector('.covl-bike').style.background = 'linear-gradient(to top, rgba(4,16,14,0.88) 0%, rgba(4,16,14,0.15) 55%, transparent 100%)';
                e.currentTarget.querySelector('.cbtn-bike').style.background = 'rgba(196,164,132,0.12)';
              }}
            >
              <img
                className="cimg-bike"
                src="https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=900&q=85&auto=format&fit=crop"
                alt="Sport Bikes"
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'transform 0.65s cubic-bezier(0.25,0.46,0.45,0.94)' }}
              />
              <div className="covl-bike" style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(4,16,14,0.88) 0%, rgba(4,16,14,0.15) 55%, transparent 100%)', transition: 'background 0.4s ease' }} />
              <div style={{ position: 'absolute', inset: 0, borderRadius: '24px', border: '1px solid rgba(196,164,132,0.18)', pointerEvents: 'none' }} />
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '2.25rem 2.5rem' }}>
                <p style={{ fontSize: '0.62rem', fontWeight: 500, letterSpacing: '0.22em', textTransform: 'uppercase', color: 'var(--clr-gold)', marginBottom: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ display: 'inline-block', width: '18px', height: '1px', background: 'var(--clr-gold)' }} />
                  Two Wheels
                </p>
                <h3 style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(1.9rem,3vw,2.75rem)', fontWeight: 400, fontStyle: 'italic', color: '#fff', marginBottom: '0.9rem', lineHeight: 1.1 }}>
                  Explore Bikes
                </h3>
                <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.85rem', lineHeight: 1.7, marginBottom: '1.5rem', maxWidth: '300px' }}>
                  Sport bikes, cruisers, scramblers — feel the rush with every ride.
                </p>
                <span className="cbtn-bike" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(196,164,132,0.12)', border: '1px solid rgba(196,164,132,0.35)', borderRadius: 'var(--r-pill)', padding: '0.65rem 1.6rem', fontSize: '0.73rem', fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--clr-gold-light)', backdropFilter: 'blur(8px)', transition: 'background 0.3s ease' }}>
                  Browse Bikes <ArrowRight size={13} />
                </span>
              </div>
            </Link>

          </div>
        </div>
      </section>

      {/* ═══════════════════════════════
          FLEET GALLERY — Horizontal scroll strip
          Reference: MakeMyTrip / Zoomcar top picks row
      ═══════════════════════════════ */}
      <section style={{ paddingBottom: '7rem', overflow: 'hidden' }}>
        {/* Header row */}
        <div className="container" style={{ marginBottom: '2.25rem', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.63rem', fontWeight: 500, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--clr-gold)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ display: 'inline-block', width: '20px', height: '1px', background: 'var(--clr-gold)', opacity: 0.6 }} />
              Our Fleet
            </p>
            <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(1.8rem,3vw,2.5rem)', fontWeight: 400, fontStyle: 'italic' }}>
              A glimpse of what awaits
            </h2>
          </div>
          <Link to="/cars" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.78rem', fontWeight: 500, color: 'var(--clr-gold)', letterSpacing: '0.06em', paddingBottom: '0.15rem', borderBottom: '1px solid rgba(196,164,132,0.35)' }}>
            View All <ChevronRight size={14} />
          </Link>
        </div>

        {/* Scrollable cards — no scrollbar */}
        <div
          style={{
            display: 'flex', gap: '1.25rem',
            overflowX: 'auto',
            paddingLeft: 'max(1.5rem, calc((100vw - 1280px)/2 + 1.5rem))',
            paddingRight: '1.5rem',
            paddingBottom: '0.5rem',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
          }}
        >
          {galleryItems.map((item, i) => (
            <Link
              key={i}
              to={item.to}
              style={{ flexShrink: 0, width: '270px', height: '360px', borderRadius: '18px', overflow: 'hidden', position: 'relative', textDecoration: 'none', display: 'block' }}
              onMouseEnter={e => { e.currentTarget.querySelector('img').style.transform = 'scale(1.08)'; }}
              onMouseLeave={e => { e.currentTarget.querySelector('img').style.transform = 'scale(1)'; }}
            >
              <img
                src={item.src}
                alt={item.label}
                style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.55s ease', display: 'block' }}
              />
              {/* Gradient */}
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(4,16,14,0.85) 0%, transparent 55%)', pointerEvents: 'none' }} />
              {/* Border */}
              <div style={{ position: 'absolute', inset: 0, border: '1px solid rgba(196,164,132,0.15)', borderRadius: '18px', pointerEvents: 'none' }} />
              {/* Labels */}
              <div style={{ position: 'absolute', bottom: '1.25rem', left: '1.25rem', right: '1.25rem' }}>
                <span style={{ display: 'inline-block', background: 'rgba(196,164,132,0.18)', border: '1px solid rgba(196,164,132,0.3)', borderRadius: 'var(--r-pill)', padding: '0.15rem 0.65rem', fontSize: '0.6rem', fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--clr-gold)', marginBottom: '0.4rem' }}>
                  {item.tag}
                </span>
                <p style={{ fontFamily: 'var(--font-head)', fontSize: '1.1rem', fontStyle: 'italic', color: '#fff', margin: 0, lineHeight: 1.2 }}>
                  {item.label}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════
          WHY CHOOSE US — Feature cards
      ═══════════════════════════════ */}
      <section style={{ padding: '7rem 0', borderTop: '1px solid rgba(196,164,132,0.06)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.7rem', fontWeight: 500, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--clr-gold)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.875rem' }}>
              <span style={{ display: 'inline-block', width: '32px', height: '1px', background: 'var(--clr-gold)', opacity: 0.5 }} />
              Why Choose Us
              <span style={{ display: 'inline-block', width: '32px', height: '1px', background: 'var(--clr-gold)', opacity: 0.5 }} />
            </p>
            <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(2rem,3.5vw,3rem)', fontWeight: 400, fontStyle: 'italic', letterSpacing: '0.01em', marginBottom: '0.75rem' }}>
              An experience like no other
            </h2>
            <p style={{ color: 'var(--clr-text-dark2)', maxWidth: '440px', margin: '0 auto', fontSize: '0.9rem', lineHeight: 1.8 }}>
              We make vehicle rental effortless, affordable, and refined.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: '1.5rem' }}>
            {features.map((f, i) => (
              <div
                key={f.title}
                className={`fade-in delay-${(i + 1) * 100}`}
                style={{ background: 'rgba(15,42,37,0.6)', border: '1px solid rgba(196,164,132,0.12)', borderRadius: '20px', padding: '2.5rem 2rem', backdropFilter: 'blur(16px)', transition: 'all 0.35s ease', cursor: 'default' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.borderColor = 'rgba(196,164,132,0.4)'; e.currentTarget.style.boxShadow = '0 20px 50px rgba(0,0,0,0.35)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = 'rgba(196,164,132,0.12)'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(196,164,132,0.1)', border: '1px solid rgba(196,164,132,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--clr-gold)', marginBottom: '1.5rem' }}>
                  {f.icon}
                </div>
                <h3 style={{ fontFamily: 'var(--font-head)', fontSize: '1.35rem', fontWeight: 600, marginBottom: '0.75rem', fontStyle: 'italic' }}>{f.title}</h3>
                <p style={{ color: 'var(--clr-text-dark2)', fontSize: '0.875rem', lineHeight: 1.75, letterSpacing: '0.02em' }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════
          WIDE IMAGE BANNER
          Full-width scenic photo with CTA on top
          Reference: Hertz / Enterprise banner section
      ═══════════════════════════════ */}
      <section style={{ position: 'relative', height: '480px', overflow: 'hidden' }}>
        {/* Background photo */}
        <img
          src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1800&q=85&auto=format&fit=crop"
          alt="Open road"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 60%', filter: 'brightness(0.35) saturate(0.6)' }}
        />
        {/* Overlay */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(4,16,14,0.85) 0%, rgba(4,16,14,0.3) 60%, transparent 100%)' }} />
        {/* Content */}
        <div className="container" style={{ position: 'relative', zIndex: 1, height: '100%', display: 'flex', alignItems: 'center' }}>
          <div style={{ maxWidth: '520px' }}>
            <p style={{ fontSize: '0.65rem', fontWeight: 500, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--clr-gold)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span style={{ display: 'inline-block', width: '24px', height: '1px', background: 'var(--clr-gold)' }} />
              Begin Your Journey
            </p>
            <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(2rem,4vw,3.25rem)', fontWeight: 400, fontStyle: 'italic', color: '#fff', marginBottom: '1.1rem', lineHeight: 1.15 }}>
              Ready to hit the road?
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.9rem', lineHeight: 1.75, marginBottom: '2rem', maxWidth: '400px' }}>
              Join thousands of satisfied customers who trust RentRide for every journey.
            </p>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn--primary" style={{ padding: '0.9rem 2.25rem', fontSize: '0.8rem' }}>
                Get Started Free <ArrowRight size={14} />
              </Link>
              <Link to="/browse" className="btn btn--secondary" style={{ padding: '0.9rem 2.25rem', fontSize: '0.8rem' }}>
                Browse All Vehicles
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Divider ornament ── */}
      <div style={{ textAlign: 'center', padding: '2rem 0', borderTop: '1px solid rgba(196,164,132,0.08)', borderBottom: '1px solid rgba(196,164,132,0.08)' }}>
        <span style={{ color: 'var(--clr-gold)', fontSize: '1.5rem', letterSpacing: '0.5rem', opacity: 0.6 }}>✦ ✦ ✦</span>
      </div>

      {/* Footer */}
      <footer style={{ padding: '1.75rem 0', textAlign: 'center', borderTop: '1px solid rgba(196,164,132,0.08)', color: 'var(--clr-text-dark3)', fontSize: '0.75rem', letterSpacing: '0.08em' }}>
        <div className="container">
          © {new Date().getFullYear()} <span style={{ color: 'var(--clr-gold)', fontFamily: 'var(--font-head)', fontStyle: 'italic', fontSize: '0.95rem' }}>RentRide</span> — Premium Vehicle Rentals
        </div>
      </footer>
    </div>
  );
}