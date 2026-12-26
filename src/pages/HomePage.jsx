import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, MessageCircle, MapPin } from 'lucide-react';
import { LOCATIONS } from '../data/locations';

const MC_LOGO = 'https://www.megachicken.com.ng/wp-content/uploads/2023/03/mega-chicken-logo.png';
const MC_BANNER = 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/banner-for-Mega-chicken7.jpg';
const BANNER_NEW = 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/banner-for-Mega-chicken-new-2.jpg';

const HERO_SLIDES = [
  { title: 'African', subtitle: 'Bringing home the richness.', cta: 'Taste it', link: '/menu?category=african', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/banner-for-Mega-chicken1.jpg' },
  { title: 'Breakfast', subtitle: 'Morning Goodness for a Fresh Start', cta: 'Enjoy breakfast with us!', link: '/menu?category=breakfast', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/banner-for-Mega-chicken2.jpg' },
  { title: 'Fast Food', subtitle: 'Quick Bites, Big Flavors.', cta: 'Grab yours', link: '/menu?category=fast-food', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/banner-for-Mega-chicken6.jpg' },
  { title: 'Chinese', subtitle: 'Take your taste buds on a trip around the world.', cta: 'Try it', link: '/menu?category=chinese', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/banner-for-Mega-chicken3.jpg' },
  { title: 'Bakery', subtitle: 'Delight in every bite.', cta: 'Get a treat', link: '/menu?category=bakery', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/banner-for-Mega-chicken5.jpg' },
  { title: 'Pizzeria', subtitle: 'Just how you want it.', cta: 'Grab a slice', link: '/menu?category=pizzeria', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/banner-for-Mega-chicken4.jpg' },
];

const GALLERY = [
  'https://www.megachicken.com.ng/wp-content/uploads/2024/06/Mega-Yam-egg-sauce-and-fried-croaker-min-scaled.jpg',
  'https://www.megachicken.com.ng/wp-content/uploads/2023/03/Interior-2.jpeg',
  'https://www.megachicken.com.ng/wp-content/uploads/2024/06/Spaghetti-jollof-and-stewed-turkey-min-scaled.jpg',
  'https://www.megachicken.com.ng/wp-content/uploads/2024/06/Mega-rice-curry-chicken-min-scaled.jpg',
  'https://www.megachicken.com.ng/wp-content/uploads/2024/06/Yellow-garri-bitterleaf-soup-ponmo-beef-and-saki-min-scaled.jpg',
];

const CATEGORY_CARDS = [
  { name: 'African', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/banner-for-Mega-chicken1.jpg', link: '/menu?category=african' },
  { name: 'Bakery', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/banner-for-Mega-chicken5.jpg', link: '/menu?category=bakery' },
  { name: 'Breakfast', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/banner-for-Mega-chicken2.jpg', link: '/menu?category=breakfast' },
  { name: 'Chinese', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/banner-for-Mega-chicken3.jpg', link: '/menu?category=chinese' },
  { name: 'Fast Food', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/banner-for-Mega-chicken6.jpg', link: '/menu?category=fast-food' },
  { name: 'Pizzarie', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/banner-for-Mega-chicken4.jpg', link: '/menu?category=pizzeria' },
];

const ARCADE_IMAGES = [
  'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.38.04.jpeg',
  'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.56.jpeg',
  'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.49-1.jpeg',
  'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.53.jpeg',
  'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.38.01-2.jpeg',
  'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.50.jpeg',
  'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.38.00.jpeg',
  'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.58.jpeg',
  'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.49-2.jpeg',
  'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.58-2.jpeg',
];

function useCarousel(length, interval = 5000) {
  const [index, setIndex] = useState(0);
  const next = useCallback(() => setIndex((i) => (i + 1) % length), [length]);
  const prev = useCallback(() => setIndex((i) => (i - 1 + length) % length), [length]);
  useEffect(() => { const t = setInterval(next, interval); return () => clearInterval(t); }, [next, interval]);
  return { index, setIndex, next, prev };
}

const Arrow = ({ dir, onClick, dark }) => (
  <button onClick={onClick}
    className={`absolute ${dir === 'left' ? 'left-2 md:left-4' : 'right-2 md:right-4'} top-1/2 -translate-y-1/2 z-10 flex items-center justify-center transition-colors ${dark ? 'text-white/60 hover:text-white' : 'w-9 h-9 rounded-full bg-white shadow-lg text-gray-500 hover:text-gray-900'}`}>
    {dir === 'left' ? <ChevronLeft size={32} strokeWidth={1.5} /> : <ChevronRight size={32} strokeWidth={1.5} />}
  </button>
);

const Dots = ({ count, active, onSelect }) => (
  <div className="flex justify-center gap-2 mt-6">
    {Array.from({ length: count }).map((_, i) => (
      <button key={i} onClick={() => onSelect(i)}
        className={`w-2.5 h-2.5 rounded-full transition-all ${active === i ? 'bg-gray-700 scale-110' : 'bg-gray-300'}`} />
    ))}
  </div>
);

export default function HomePage() {
  const hero = useCarousel(HERO_SLIDES.length, 5000);
  const catCarousel = useCarousel(CATEGORY_CARDS.length, 5000);
  const locCarousel = useCarousel(Math.ceil(LOCATIONS.length / 2), 6000);
  const arcadeCarousel = useCarousel(ARCADE_IMAGES.length, 3000);

  const visibleCats = [];
  for (let i = 0; i < 3; i++) visibleCats.push(CATEGORY_CARDS[(catCarousel.index + i) % CATEGORY_CARDS.length]);

  return (
    <div style={{ background: '#fff' }}>

      {/* === 1. HERO CAROUSEL === */}
      <section className="relative w-full" style={{ height: '100vh', minHeight: 550 }}>
        {HERO_SLIDES.map((s, i) => (
          <div key={i} className="absolute inset-0 transition-opacity duration-700"
            style={{ opacity: hero.index === i ? 1 : 0, zIndex: hero.index === i ? 1 : 0 }}>
            <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${s.image})` }} />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, rgba(0,0,0,.45) 0%, transparent 60%)' }} />
            <div className="absolute bottom-[12%] left-[4%] z-10" style={{ maxWidth: 500 }}>
              <h2 className="text-white leading-[.95] mb-3"
                style={{ fontFamily: "'Playfair Display',serif", fontSize: 'clamp(48px,8vw,90px)', fontWeight: 700 }}>
                {s.title}
              </h2>
              <p className="text-white/80 italic mb-5" style={{ fontSize: 'clamp(14px,1.2vw,17px)' }}>{s.subtitle}</p>
              <Link to={s.link}
                className="inline-block px-7 py-3 rounded text-sm font-semibold hover:brightness-110 transition"
                style={{ background: '#FFC107', color: '#1a1a1a' }}>
                {s.cta}
              </Link>
            </div>
          </div>
        ))}
        <Arrow dir="left" onClick={hero.prev} dark />
        <Arrow dir="right" onClick={hero.next} dark />
      </section>

      {/* === 2. EASIEST WAY TO ORDER (yellow, two-column) === */}
      <section className="py-14 md:py-20 px-6 md:px-12" style={{ background: '#FFC107' }}>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-8 md:gap-12">
          <div className="md:w-[40%] shrink-0">
            <h2 className="mb-5"
              style={{ fontFamily: "'Playfair Display',serif", fontSize: 'clamp(28px,3.5vw,44px)', fontWeight: 700, color: '#8b1a1a', lineHeight: 1.15 }}>
              Easiest way to place your order
            </h2>
            <a href="https://www.megachicken.com.ng/locations/" target="_blank" rel="noopener noreferrer"
              className="inline-block px-6 py-3 text-sm font-bold text-white uppercase tracking-wider rounded hover:opacity-90 transition"
              style={{ background: '#cf2e2e' }}>
              Chat With Us
            </a>
          </div>
          <div className="md:w-[60%]">
            <img src={MC_BANNER} alt="Order Now" className="w-full h-auto block" style={{ borderRadius: 12 }} />
          </div>
        </div>
      </section>

      {/* === 3. FOOD PHOTO BENTO GRID (yellow bg) === */}
      <section className="py-10 px-6 md:px-12" style={{ background: '#FFC107' }}>
        <div className="max-w-6xl mx-auto">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gridTemplateRows: '1fr 1fr', gap: 12, height: 'min(55vw, 550px)' }}>
            <div style={{ gridRow: '1 / 3', borderRadius: 12, overflow: 'hidden', border: '3px solid #fff' }}>
              <img src={GALLERY[0]} alt="" className="w-full h-full object-cover" />
            </div>
            <div style={{ borderRadius: 12, overflow: 'hidden', border: '3px solid #fff' }}>
              <img src={GALLERY[1]} alt="" className="w-full h-full object-cover" />
            </div>
            <div style={{ borderRadius: 12, overflow: 'hidden', border: '3px solid #fff' }}>
              <img src={GALLERY[2]} alt="" className="w-full h-full object-cover" />
            </div>
            <div style={{ borderRadius: 12, overflow: 'hidden', border: '3px solid #fff' }}>
              <img src={GALLERY[3]} alt="" className="w-full h-full object-cover" />
            </div>
            <div style={{ borderRadius: 12, overflow: 'hidden', border: '3px solid #fff' }}>
              <img src={GALLERY[4]} alt="" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* === 4. FOOD OF THE ROYALS (text LEFT, logo RIGHT) === */}
      <section className="py-16" style={{ background: '#fff' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 40px' }} className="flex flex-col md:flex-row items-start gap-8 md:gap-16">
          <div className="md:flex-1 min-w-0">
            <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 'clamp(28px,3vw,42px)', fontWeight: 700, color: '#cf2e2e', marginBottom: 20, fontStyle: 'italic' }}>
              Food Of The Royals
            </h2>
            <div style={{ fontSize: 15, lineHeight: 1.8, color: '#555' }}>
              <p style={{ marginBottom: 14 }}>At Mega Chicken, we celebrate global flavors brought to life by culinary masters. From international delights to local favorites, we have something to tantalize every taste bud.</p>
              <p style={{ marginBottom: 14 }}>Each bite is a journey for your senses, a testament to the fresh, high-quality ingredients we use.</p>
              <p style={{ marginBottom: 14 }}>Mega Chicken is more than fine dining—it's a family haven! Our "Fantasy Land" arcade bursts with games, keeping kids entertained for hours. it's the perfect place to create lasting memories.</p>
              <p style={{ fontWeight: 600, color: '#333', textTransform: 'uppercase', letterSpacing: '0.03em', fontSize: 14, marginTop: 20 }}>
                CRAVING A ROYAL FEAST?  Be served as a royal at mega chicken.
              </p>
            </div>
          </div>
          <div className="md:w-[200px] shrink-0 flex justify-center md:justify-end">
            <img src={MC_LOGO} alt="Mega Chicken Logo" style={{ width: 180, height: 'auto' }} />
          </div>
        </div>
      </section>

      {/* === 5. CATEGORY CAROUSEL (yellow bar on TOP, gaps, dots) === */}
      <section className="py-10" style={{ background: '#fdf6e3' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 56px' }} className="relative">
          <div className="grid grid-cols-3 gap-5">
            {visibleCats.map((c, i) => (
              <Link key={c.name + i} to={c.link} className="group block overflow-hidden" style={{ borderRadius: 12 }}>
                <div className="py-3 text-center" style={{ background: '#FFC107' }}>
                  <span className="font-bold text-gray-900 text-sm md:text-base">{c.name}</span>
                </div>
                <div className="aspect-[4/3]">
                  <img src={c.image} alt={c.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
              </Link>
            ))}
          </div>
          <Arrow dir="left" onClick={catCarousel.prev} />
          <Arrow dir="right" onClick={catCarousel.next} />
        </div>
        <Dots count={CATEGORY_CARDS.length} active={catCarousel.index} onSelect={catCarousel.setIndex} />
      </section>

      {/* === 6. 7TH CONTINENT (RED background) === */}
      <section className="py-16 px-6 md:px-12" style={{ background: '#cf2e2e' }}>
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="mb-2"
            style={{ fontFamily: "'Playfair Display',serif", fontSize: 'clamp(28px,3vw,44px)', fontWeight: 700, color: '#FFC107', fontStyle: 'italic' }}>
            7th Continent Restaurant
          </h2>
          <p className="text-white/70 text-xs md:text-sm uppercase tracking-[.25em] mb-1">Continental & Chinese, A La Carte Meals</p>
          <p className="text-white/50 text-xs uppercase tracking-[.2em] mb-8">Opens between 11am and 10pm daily</p>
          <div className="aspect-video rounded-lg overflow-hidden shadow-2xl bg-black">
            <iframe className="w-full h-full"
              src="https://www.youtube.com/embed/gjFoPTl5Fng"
              title="7th Continent" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
          </div>
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            {[{ l: LOCATIONS[2], n: 'Ikeja' }, { l: LOCATIONS[0], n: 'Ikota' }].map(({ l, n }) => (
              <a key={n} href={l.whatsapp} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold rounded hover:opacity-90 transition"
                style={{ background: '#FFC107', color: '#1a1a1a' }}>
                <MessageCircle size={14} /> Chat to Order - {n}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* === 7. LOCATIONS (yellow bg, 2-at-a-time carousel with building images) === */}
      <section className="py-16 px-6 md:px-12" style={{ background: '#FFC107' }}>
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="mb-2"
            style={{ fontFamily: "'Playfair Display',serif", fontSize: 'clamp(26px,3vw,40px)', fontWeight: 700, color: '#cf2e2e', fontStyle: 'italic' }}>
            We have outlets nearby,
          </h2>
          <p className="text-gray-800/60 text-[11px] uppercase tracking-[.3em] mb-10 font-semibold">Find one closest to you</p>
          <div className="relative" style={{ padding: '0 48px' }}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[locCarousel.index * 2, locCarousel.index * 2 + 1].map((li) => {
                const loc = LOCATIONS[li % LOCATIONS.length];
                return (
                  <div key={loc.id}>
                    <h3 className="font-bold text-gray-900 text-lg mb-4">{loc.name}</h3>
                    <div className="rounded-xl overflow-hidden mb-4 bg-white shadow-md" style={{ border: '4px solid #fff' }}>
                      <img src={loc.image} alt={loc.name} className="w-full aspect-[16/10] object-cover" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <a href={loc.whatsapp} target="_blank" rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 py-3 text-sm font-bold text-white rounded hover:opacity-90 transition"
                        style={{ background: '#cf2e2e' }}>
                        <MessageCircle size={16} /> Chat to Order
                      </a>
                      <a href={loc.maps} target="_blank" rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 py-3 text-sm font-bold text-white rounded hover:opacity-90 transition"
                        style={{ background: '#cf2e2e' }}>
                        <MapPin size={16} /> Locate on Map
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
            <Arrow dir="left" onClick={locCarousel.prev} />
            <Arrow dir="right" onClick={locCarousel.next} />
          </div>
          <Dots count={Math.ceil(LOCATIONS.length / 2)} active={locCarousel.index} onSelect={locCarousel.setIndex} />
        </div>
      </section>

      {/* === 8. ARCADE (cream bg, red heading, wide carousel with dots) === */}
      <section className="py-16" style={{ background: '#fdf6e3' }}>
        <div className="text-center px-6 mb-8">
          <h2 className="mb-2"
            style={{ fontFamily: "'Playfair Display',serif", fontSize: 'clamp(26px,3vw,40px)', fontWeight: 700, color: '#cf2e2e', fontStyle: 'italic' }}>
            Arcade Center for Kiddies
          </h2>
          <p className="text-gray-600 text-[12px] uppercase tracking-[.25em] font-semibold">Location — Ikeja</p>
          <p className="text-gray-500 text-[12px] uppercase tracking-[.2em] mt-2">Opens between 11 AM and 10 PM daily every Friday to Sunday</p>
          <p className="text-gray-500 text-[12px] uppercase tracking-[.2em]">Also open during all holidays</p>
        </div>
        <div className="relative max-w-6xl mx-auto px-6">
          <div className="flex gap-[3px] overflow-hidden">
            {[0, 1, 2, 3, 4].map((off) => {
              const idx = (arcadeCarousel.index + off) % ARCADE_IMAGES.length;
              return (
                <div key={off} className="shrink-0" style={{ width: '25%' }}>
                  <img src={ARCADE_IMAGES[idx]} alt={`Arcade ${idx + 1}`} className="w-full h-auto object-cover" style={{ borderRadius: 8 }} />
                </div>
              );
            })}
          </div>
          <Arrow dir="left" onClick={arcadeCarousel.prev} dark />
          <Arrow dir="right" onClick={arcadeCarousel.next} dark />
        </div>
        <Dots count={ARCADE_IMAGES.length} active={arcadeCarousel.index} onSelect={arcadeCarousel.setIndex} />
      </section>
    </div>
  );
}
