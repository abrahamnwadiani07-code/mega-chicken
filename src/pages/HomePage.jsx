import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, MessageCircle, MapPin } from 'lucide-react';
import { LOCATIONS } from '../data/locations';

const MC_LOGO = 'https://www.megachicken.com.ng/wp-content/uploads/2023/03/mega-chicken-logo.png';
const MC_BANNER = 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/banner-for-Mega-chicken7.jpg';

const HERO_SLIDES = [
  { title: 'African', subtitle: 'Bringing home the richness.', cta: 'Taste it', link: '/menu?category=african', image: 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=1920&q=80' },
  { title: 'Breakfast', subtitle: 'Morning Goodness for a Fresh Start', cta: 'Enjoy breakfast with us!', link: '/menu?category=breakfast', image: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=1920&q=80' },
  { title: 'Fast Food', subtitle: 'Quick Bites, Big Flavors.', cta: 'Grab yours', link: '/menu?category=fast-food', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1920&q=80' },
  { title: 'Chinese', subtitle: 'Take your taste buds on a trip around the world.', cta: 'Try it', link: '/menu?category=chinese', image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=1920&q=80' },
  { title: 'Bakery', subtitle: 'Delight in every bite.', cta: 'Get a treat', link: '/menu?category=bakery', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=1920&q=80' },
  { title: 'Pizzeria', subtitle: 'Just how you want it.', cta: 'Grab a slice', link: '/menu?category=pizzeria', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1920&q=80' },
];

const CATEGORY_CARDS = [
  { name: 'African', image: 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=600&q=80', link: '/menu?category=african' },
  { name: 'Bakery', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&q=80', link: '/menu?category=bakery' },
  { name: 'Breakfast', image: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=600&q=80', link: '/menu?category=breakfast' },
  { name: 'Chinese', image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600&q=80', link: '/menu?category=chinese' },
  { name: 'Fast Food', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80', link: '/menu?category=fast-food' },
  { name: 'Pizzarie', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80', link: '/menu?category=pizzeria' },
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

const Arrow = ({ dir, onClick, variant = 'light' }) => {
  const cls = variant === 'dark'
    ? 'text-white/60 hover:text-white'
    : 'w-9 h-9 rounded-full bg-white shadow-lg text-gray-500 hover:text-gray-900';
  return (
    <button onClick={onClick}
      className={`absolute ${dir === 'left' ? 'left-2 md:left-4' : 'right-2 md:right-4'} top-1/2 -translate-y-1/2 z-10 flex items-center justify-center transition-colors ${cls}`}>
      {dir === 'left' ? <ChevronLeft size={32} strokeWidth={1.5} /> : <ChevronRight size={32} strokeWidth={1.5} />}
    </button>
  );
};

export default function HomePage() {
  const hero = useCarousel(HERO_SLIDES.length, 5000);
  const catCarousel = useCarousel(CATEGORY_CARDS.length, 5000);
  const arcadeCarousel = useCarousel(ARCADE_IMAGES.length, 3000);

  const visibleCats = [];
  for (let i = 0; i < 3; i++) visibleCats.push(CATEGORY_CARDS[(catCarousel.index + i) % CATEGORY_CARDS.length]);

  return (
    <div style={{ background: '#fff' }}>

      {/* === HERO === */}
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
              <p className="text-white/80 italic mb-5" style={{ fontSize: 'clamp(14px,1.2vw,17px)' }}>
                {s.subtitle}
              </p>
              <Link to={s.link}
                className="inline-block px-7 py-3 rounded text-sm font-semibold hover:brightness-110 transition"
                style={{ background: '#FFC107', color: '#1a1a1a' }}>
                {s.cta}
              </Link>
            </div>
          </div>
        ))}
        <Arrow dir="left" onClick={hero.prev} variant="dark" />
        <Arrow dir="right" onClick={hero.next} variant="dark" />
      </section>

      {/* === EASIEST WAY TO ORDER + BANNER (two-column on yellow) === */}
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
            <img src={MC_BANNER} alt="Mega Chicken - Order Now" className="w-full h-auto block" style={{ borderRadius: 12 }} />
          </div>
        </div>
      </section>

      {/* === FOOD OF THE ROYALS === */}
      <section className="py-16 px-6 md:px-12" style={{ background: '#fff' }}>
        <div style={{ maxWidth: 800, margin: '0 auto', textAlign: 'center' }}>
          <img src={MC_LOGO} alt="Mega Chicken" style={{ height: 100, margin: '0 auto 24px' }} />
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 'clamp(28px,3vw,42px)', fontWeight: 700, color: '#cf2e2e', marginBottom: 24 }}>
            Food Of The Royals
          </h2>
          <div style={{ textAlign: 'center', fontSize: 15, lineHeight: 1.8, color: '#555' }}>
            <p style={{ marginBottom: 16 }}>At Mega Chicken, we celebrate global flavors brought to life by culinary masters. From international delights to local favorites, we have something to tantalize every taste bud.</p>
            <p style={{ marginBottom: 16 }}>Each bite is a journey for your senses, a testament to the fresh, high-quality ingredients we use.</p>
            <p style={{ marginBottom: 16 }}>Mega Chicken is more than fine dining — it's a family haven! Our "Fantasy Land" arcade bursts with games, keeping kids entertained for hours. It's the perfect place to create lasting memories.</p>
            <p style={{ fontWeight: 600, color: '#333', textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: 13, marginTop: 24 }}>
              CRAVING A ROYAL FEAST? Be served as a royal at mega chicken.
            </p>
          </div>
        </div>
      </section>

      {/* === CATEGORY CAROUSEL === */}
      <section className="py-8 px-4" style={{ background: '#fff' }}>
        <div className="max-w-[960px] mx-auto relative" style={{ padding: '0 40px' }}>
          <div className="grid grid-cols-3 gap-[2px]">
            {visibleCats.map((c, i) => (
              <Link key={c.name + i} to={c.link} className="group block relative overflow-hidden" style={{ borderRadius: 12 }}>
                <div className="aspect-[3/4]">
                  <img src={c.image} alt={c.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="absolute bottom-0 inset-x-0 py-3 text-center" style={{ background: 'rgba(0,0,0,.5)' }}>
                  <span className="text-white font-bold text-sm tracking-wide">{c.name}</span>
                </div>
              </Link>
            ))}
          </div>
          <Arrow dir="left" onClick={catCarousel.prev} />
          <Arrow dir="right" onClick={catCarousel.next} />
        </div>
      </section>

      {/* === 7TH CONTINENT === */}
      <section className="py-16 px-4" style={{ background: '#fff' }}>
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="mb-1"
            style={{ fontFamily: "'Playfair Display',serif", fontSize: 'clamp(26px,3vw,42px)', fontWeight: 700, color: '#333' }}>
            7th Continent Restaurant
          </h2>
          <p className="text-gray-500 text-xs uppercase tracking-[.25em] mb-0.5">Continental & Chinese, A La Carte Meals</p>
          <p className="text-gray-400 text-xs uppercase tracking-[.2em] mb-8">opens between 11am and 10pm daily</p>
          <div className="aspect-video rounded-lg overflow-hidden shadow-lg bg-black">
            <iframe className="w-full h-full"
              src="https://www.youtube.com/embed/gjFoPTl5Fng"
              title="7th Continent" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
          </div>
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            {[{ l: LOCATIONS[2], n: 'Ikeja' }, { l: LOCATIONS[0], n: 'Ikota' }].map(({ l, n }) => (
              <a key={n} href={l.whatsapp} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white rounded hover:opacity-90 transition"
                style={{ background: '#cf2e2e' }}>
                <MessageCircle size={14} /> Chat to Order - {n}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* === LOCATIONS === */}
      <section className="py-16 px-4" style={{ background: '#f7f7f7' }}>
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="mb-1"
            style={{ fontFamily: "'Playfair Display',serif", fontSize: 'clamp(24px,3vw,36px)', fontWeight: 700, color: '#333' }}>
            We have outlets nearby,
          </h2>
          <p className="text-gray-400 text-[11px] uppercase tracking-[.3em] mb-10 font-medium">Find one closest to you</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {LOCATIONS.map((loc) => (
              <div key={loc.id}>
                <h3 className="font-bold text-gray-900 text-sm mb-4">{loc.name}</h3>
                <div className="space-y-2">
                  <a href={loc.whatsapp} target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold text-white rounded hover:opacity-90 transition"
                    style={{ background: '#cf2e2e' }}>
                    <MessageCircle size={12} /> Chat to Order
                  </a>
                  <a href={loc.maps} target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold text-gray-600 rounded border border-gray-300 hover:bg-gray-100 transition">
                    <MapPin size={12} /> Locate on Map
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* === ARCADE === */}
      <section className="py-16" style={{ background: '#fff' }}>
        <div className="text-center px-4 mb-8">
          <h2 className="mb-1"
            style={{ fontFamily: "'Playfair Display',serif", fontSize: 'clamp(24px,3vw,36px)', fontWeight: 700, color: '#333' }}>
            Arcade Center for Kiddies
          </h2>
          <p className="text-gray-500 text-[11px] uppercase tracking-[.25em] font-medium">Location — Ikeja</p>
          <p className="text-gray-400 text-[11px] uppercase tracking-[.2em] mt-1">opens between 11 AM and 10 PM daily every Friday to Sunday</p>
          <p className="text-gray-400 text-[11px] uppercase tracking-[.2em]">Also open during all holidays</p>
        </div>
        <div className="relative max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-[2px] overflow-hidden rounded-lg">
            {[0, 1, 2, 3].map((off) => {
              const idx = (arcadeCarousel.index + off) % ARCADE_IMAGES.length;
              return (
                <div key={off} className="aspect-[3/4]">
                  <img src={ARCADE_IMAGES[idx]} alt={`Arcade ${idx + 1}`} className="w-full h-full object-cover" />
                </div>
              );
            })}
          </div>
          <Arrow dir="left" onClick={arcadeCarousel.prev} variant="dark" />
          <Arrow dir="right" onClick={arcadeCarousel.next} variant="dark" />
        </div>
      </section>
    </div>
  );
}
