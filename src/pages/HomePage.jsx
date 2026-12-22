import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, MessageCircle, MapPin } from 'lucide-react';
import { LOCATIONS } from '../data/locations';

const MC_LOGO = 'https://www.megachicken.com.ng/wp-content/uploads/2023/03/mega-chicken-logo.png';
const MC_BANNER = 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/banner-for-Mega-chicken7.jpg';

const HERO_SLIDES = [
  { title: 'Bakery', subtitle: 'Delight in every bite.', cta: 'Get a treat', link: '/menu?category=bakery', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.38.04.jpeg' },
  { title: 'African', subtitle: 'Taste the tradition.', cta: 'Explore dishes', link: '/menu?category=african', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.56.jpeg' },
  { title: 'Fast Food', subtitle: 'Quick bites, big flavour.', cta: 'Order now', link: '/menu?category=fast-food', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.49-1.jpeg' },
  { title: 'Chinese', subtitle: 'Flavours from the East.', cta: 'View menu', link: '/menu?category=chinese', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.53.jpeg' },
  { title: 'Pizzeria', subtitle: 'Freshly baked, always hot.', cta: 'Order now', link: '/menu?category=pizzeria', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.38.01-2.jpeg' },
];

const GALLERY = [
  'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.50.jpeg',
  'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.38.00.jpeg',
  'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.58.jpeg',
  'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.49-2.jpeg',
  'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.58-2.jpeg',
];

const CATEGORY_CARDS = [
  { name: 'Pizzarie', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.38.01-2.jpeg', link: '/menu?category=pizzeria' },
  { name: 'African', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.49-2.jpeg', link: '/menu?category=african' },
  { name: 'Bakery', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.38.04.jpeg', link: '/menu?category=bakery' },
  { name: 'Fast Food', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.50.jpeg', link: '/menu?category=fast-food' },
  { name: 'Chinese', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.53.jpeg', link: '/menu?category=chinese' },
  { name: 'Breakfast', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.56.jpeg', link: '/menu?category=breakfast' },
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

function CarouselArrow({ direction, onClick, variant = 'light' }) {
  const isLeft = direction === 'left';
  const Icon = isLeft ? ChevronLeft : ChevronRight;
  const base = variant === 'dark'
    ? 'bg-black/25 hover:bg-black/50 text-white'
    : 'bg-white/90 hover:bg-white text-gray-700 shadow-md';
  return (
    <button onClick={onClick}
      className={`absolute ${isLeft ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full flex items-center justify-center transition-colors ${base}`}>
      <Icon size={22} />
    </button>
  );
}

function Dots({ count, active, onSelect, dark }) {
  return (
    <div className="flex justify-center gap-2 mt-5">
      {Array.from({ length: count }).map((_, i) => (
        <button key={i} onClick={() => onSelect(i)}
          className={`w-2.5 h-2.5 rounded-full transition-all ${active === i
            ? (dark ? 'bg-white scale-110' : 'bg-gray-900 scale-110')
            : (dark ? 'bg-white/40' : 'bg-gray-900/25')
          }`} />
      ))}
    </div>
  );
}

export default function HomePage() {
  const hero = useCarousel(HERO_SLIDES.length, 5000);
  const catCarousel = useCarousel(CATEGORY_CARDS.length, 4000);
  const locCarousel = useCarousel(Math.ceil(LOCATIONS.length / 2), 6000);
  const arcadeCarousel = useCarousel(ARCADE_IMAGES.length, 3000);

  const visibleCats = [];
  for (let i = 0; i < 3; i++) visibleCats.push(CATEGORY_CARDS[(catCarousel.index + i) % CATEGORY_CARDS.length]);
  const locStart = locCarousel.index * 2;
  const visibleLocs = LOCATIONS.slice(locStart, locStart + 2);

  return (
    <div style={{ background: '#fdf6e3' }}>

      {/* ═══ 1. HERO CAROUSEL ═══════════════════════════════════════════ */}
      <section className="relative w-full pt-[72px]">
        <div className="relative w-full" style={{ height: 'min(75vh, 680px)', minHeight: 420 }}>
          {HERO_SLIDES.map((slide, i) => (
            <div key={i} className="absolute inset-0 transition-opacity duration-700"
              style={{ opacity: hero.index === i ? 1 : 0, zIndex: hero.index === i ? 1 : 0 }}>
              <img src={slide.image} alt={slide.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.05) 65%)' }} />
              <div className="absolute bottom-14 md:bottom-20 left-6 md:left-14 z-10 max-w-md">
                <h2 className="text-[56px] md:text-[80px] font-black text-white/70 leading-[0.95]"
                  style={{ fontFamily: 'Playfair Display, serif' }}>
                  {slide.title}
                </h2>
                <p className="text-white/60 text-base md:text-lg italic mt-2 mb-5">{slide.subtitle}</p>
                <Link to={slide.link}
                  className="inline-block px-6 py-2.5 text-sm font-bold rounded"
                  style={{ background: '#FFC107', color: '#1a1a1a' }}>
                  {slide.cta}
                </Link>
              </div>
            </div>
          ))}
          <CarouselArrow direction="left" onClick={hero.prev} variant="dark" />
          <CarouselArrow direction="right" onClick={hero.next} variant="dark" />
          <Dots count={HERO_SLIDES.length} active={hero.index} onSelect={hero.setIndex} dark />
        </div>
      </section>

      {/* ═══ 2. EASIEST WAY TO ORDER + BANNER ═══════════════════════════ */}
      <section style={{ background: '#FFC107' }} className="py-10 md:py-14 px-5 md:px-10">
        <div className="max-w-[1140px] mx-auto flex flex-col md:flex-row items-center gap-8 md:gap-10">
          <div className="md:w-[30%] text-center md:text-left shrink-0">
            <h2 className="text-[28px] md:text-[36px] font-black text-[#1a1a1a] leading-snug"
              style={{ fontFamily: 'Playfair Display, serif' }}>
              Easiest way to place your order
            </h2>
            <a href={LOCATIONS[0].whatsapp} target="_blank" rel="noopener noreferrer"
              className="inline-block mt-5 px-6 py-2.5 text-sm font-bold text-white rounded"
              style={{ background: '#cf2e2e' }}>
              CHAT WITH US
            </a>
          </div>
          <div className="md:w-[70%] rounded-2xl overflow-hidden shadow-xl">
            <img src={MC_BANNER} alt="Order Now - Mega Chicken" className="w-full h-auto block" />
          </div>
        </div>
      </section>

      {/* ═══ 3. FOOD PHOTO GALLERY ══════════════════════════════════════ */}
      <section style={{ background: '#FFC107' }} className="pb-10 px-5 md:px-10">
        <div className="max-w-[1100px] mx-auto">
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gridTemplateRows: '1fr 1fr',
            gap: '10px',
            height: 'min(50vw, 520px)',
          }}>
            <div style={{ gridRow: '1 / 3', borderRadius: 12, overflow: 'hidden' }}>
              <img src={GALLERY[0]} alt="" className="w-full h-full object-cover" />
            </div>
            <div style={{ borderRadius: 12, overflow: 'hidden' }}>
              <img src={GALLERY[1]} alt="" className="w-full h-full object-cover" />
            </div>
            <div style={{ borderRadius: 12, overflow: 'hidden' }}>
              <img src={GALLERY[2]} alt="" className="w-full h-full object-cover" />
            </div>
            <div style={{ borderRadius: 12, overflow: 'hidden' }}>
              <img src={GALLERY[3]} alt="" className="w-full h-full object-cover" />
            </div>
            <div style={{ borderRadius: 12, overflow: 'hidden' }}>
              <img src={GALLERY[4]} alt="" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* ═══ 4. FOOD OF THE ROYALS ══════════════════════════════════════ */}
      <section style={{ background: '#fdf6e3' }} className="py-14 md:py-20 px-5 md:px-10">
        <div className="max-w-[1100px] mx-auto flex flex-col md:flex-row items-start gap-8 md:gap-14">
          <div className="md:flex-1">
            <h2 className="text-[36px] md:text-[44px] font-black leading-tight mb-5"
              style={{ fontFamily: 'Playfair Display, serif', color: '#cf2e2e' }}>
              Food Of The Royals
            </h2>
            <div className="space-y-4 text-gray-600 leading-relaxed text-[15px]">
              <p>At Mega Chicken, we celebrate global flavors brought to life by culinary masters. From international delights to local favorites, we have something to tantalize every taste bud.</p>
              <p>Each bite is a journey for your senses, a testament to the fresh, high-quality ingredients we use.</p>
              <p>Mega Chicken is more than fine dining—it's a family haven! Our "Fantasy Land" arcade bursts with games, keeping kids entertained for hours. it's the perfect place to create lasting memories.</p>
              <p className="font-semibold text-gray-800 uppercase tracking-wide text-sm pt-1">
                CRAVING A ROYAL FEAST? &nbsp;Be served as a royal at mega chicken.
              </p>
            </div>
          </div>
          <div className="md:w-[220px] shrink-0 flex justify-center md:justify-end md:pt-4">
            <img src={MC_LOGO} alt="Mega Chicken Logo" className="w-44 md:w-[200px] h-auto" />
          </div>
        </div>
      </section>

      {/* ═══ 5. CATEGORY CAROUSEL ═══════════════════════════════════════ */}
      <section style={{ background: '#fdf6e3' }} className="pb-14 px-5 md:px-10">
        <div className="max-w-[1100px] mx-auto relative px-6 md:px-8">
          <div className="grid grid-cols-3 gap-4 md:gap-5">
            {visibleCats.map((cat, i) => (
              <Link key={cat.name + i} to={cat.link} className="group block overflow-hidden rounded-xl">
                <div className="py-2.5 text-center" style={{ background: '#FFC107' }}>
                  <span className="font-bold text-gray-900 text-sm md:text-base">{cat.name}</span>
                </div>
                <div className="aspect-[4/5] overflow-hidden">
                  <img src={cat.image} alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
              </Link>
            ))}
          </div>
          <CarouselArrow direction="left" onClick={catCarousel.prev} />
          <CarouselArrow direction="right" onClick={catCarousel.next} />
        </div>
      </section>

      {/* ═══ 6. 7TH CONTINENT RESTAURANT ════════════════════════════════ */}
      <section style={{ background: '#cf2e2e' }} className="py-12 md:py-16 px-5 md:px-10">
        <div className="max-w-[1100px] mx-auto text-center">
          <h2 className="text-[32px] md:text-[44px] font-black mb-2"
            style={{ fontFamily: 'Playfair Display, serif', color: '#FFC107' }}>
            7th Continent Restaurant
          </h2>
          <p className="text-white/70 text-[11px] md:text-xs uppercase tracking-[0.25em] mb-0.5">
            Continental & Chinese, À La Carte Meals
          </p>
          <p className="text-white/50 text-[11px] uppercase tracking-[0.2em] mb-8">
            Opens between 11am and 10pm daily
          </p>
          <div className="aspect-video w-full rounded-lg overflow-hidden shadow-2xl bg-black">
            <iframe className="w-full h-full" src="https://www.youtube.com/embed/dQw4w9WgXcQ"
              title="7th Continent Restaurant"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen />
          </div>
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            {[{ loc: LOCATIONS[2], label: 'Ikeja' }, { loc: LOCATIONS[0], label: 'Ikota' }].map(({ loc, label }) => (
              <a key={label} href={loc.whatsapp} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 font-bold rounded text-sm"
                style={{ background: '#FFC107', color: '#1a1a1a' }}>
                <MessageCircle size={14} /> Chat to Order - {label}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ 7. LOCATIONS CAROUSEL ══════════════════════════════════════ */}
      <section style={{ background: '#FFC107' }} className="py-12 md:py-16 px-5 md:px-10">
        <div className="max-w-[1100px] mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-[28px] md:text-[36px] font-black leading-tight"
              style={{ fontFamily: 'Playfair Display, serif', color: '#cf2e2e' }}>
              We have outlets nearby,
            </h2>
            <p className="text-gray-800/50 text-[11px] uppercase tracking-[0.25em] mt-2 font-semibold">
              Find one closest to you
            </p>
          </div>

          <div className="relative px-6 md:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {visibleLocs.map((loc) => (
                <div key={loc.id} className="text-center">
                  <h3 className="font-bold text-gray-900 text-base md:text-lg mb-3">{loc.name}</h3>
                  <div className="rounded-lg overflow-hidden aspect-[16/10] mb-4 border-[3px] border-white/60">
                    <img src={loc.image} alt={loc.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex gap-3 justify-center">
                    {[
                      { href: loc.whatsapp, icon: <MessageCircle size={14} />, label: 'Chat to Order' },
                      { href: loc.maps, icon: <MapPin size={14} />, label: 'Locate on Map' },
                    ].map((btn) => (
                      <a key={btn.label} href={btn.href} target="_blank" rel="noopener noreferrer"
                        className="flex-1 max-w-[170px] flex items-center justify-center gap-1.5 py-2.5 font-bold rounded text-xs md:text-sm text-white"
                        style={{ background: '#cf2e2e' }}>
                        {btn.icon} {btn.label}
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <CarouselArrow direction="left" onClick={locCarousel.prev} />
            <CarouselArrow direction="right" onClick={locCarousel.next} />
          </div>
          <Dots count={Math.ceil(LOCATIONS.length / 2)} active={locCarousel.index} onSelect={locCarousel.setIndex} />
        </div>
      </section>

      {/* ═══ 8. ARCADE CENTER FOR KIDDIES ═══════════════════════════════ */}
      <section style={{ background: '#fdf6e3' }} className="py-12 md:py-16">
        <div className="text-center px-5 md:px-10 mb-6">
          <h2 className="text-[28px] md:text-[36px] font-black mb-1"
            style={{ fontFamily: 'Playfair Display, serif', color: '#cf2e2e' }}>
            Arcade Center for Kiddies
          </h2>
          <p className="text-gray-600 text-[11px] uppercase tracking-[0.25em] font-semibold">
            Location – Ikeja
          </p>
          <p className="text-gray-500 text-[11px] uppercase tracking-wider mt-1">
            Opens between 11 AM and 10 PM daily every Friday to Sunday
          </p>
          <p className="text-gray-500 text-[11px] uppercase tracking-wider">
            Also open during all holidays
          </p>
        </div>

        <div className="relative max-w-[1100px] mx-auto px-5 md:px-10">
          <div className="grid grid-cols-4 gap-0 overflow-hidden">
            {[0, 1, 2, 3].map((offset) => {
              const idx = (arcadeCarousel.index + offset) % ARCADE_IMAGES.length;
              return (
                <div key={offset} className="aspect-[3/4]">
                  <img src={ARCADE_IMAGES[idx]} alt={`Arcade ${idx + 1}`} className="w-full h-full object-cover" />
                </div>
              );
            })}
          </div>
          <CarouselArrow direction="left" onClick={arcadeCarousel.prev} variant="dark" />
          <CarouselArrow direction="right" onClick={arcadeCarousel.next} variant="dark" />
        </div>
        <Dots count={ARCADE_IMAGES.length} active={arcadeCarousel.index} onSelect={arcadeCarousel.setIndex} />
      </section>
    </div>
  );
}
