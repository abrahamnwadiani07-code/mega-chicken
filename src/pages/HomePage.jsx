import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, MessageCircle, MapPin } from 'lucide-react';
import { LOCATIONS } from '../data/locations';

const MC_LOGO = 'https://www.megachicken.com.ng/wp-content/uploads/2023/03/mega-chicken-logo.png';
const MC_BANNER = 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/banner-for-Mega-chicken7.jpg';

const HERO_SLIDES = [
  { title: 'African', subtitle: 'Bringing home the richness.', cta: 'Taste it', link: '/menu?category=african', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.56.jpeg' },
  { title: 'Breakfast', subtitle: 'Morning Goodness for a Fresh Start', cta: 'Enjoy breakfast with us!', link: '/menu?category=breakfast', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.49-2.jpeg' },
  { title: 'Fast Food', subtitle: 'Quick Bites, Big Flavors.', cta: 'Grab yours', link: '/menu?category=fast-food', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.49-1.jpeg' },
  { title: 'Chinese', subtitle: 'Take your taste buds on a trip around the world.', cta: 'Try it', link: '/menu?category=chinese', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.53.jpeg' },
  { title: 'Bakery', subtitle: 'Delight in every bite.', cta: 'Get a treat', link: '/menu?category=bakery', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.38.04.jpeg' },
  { title: 'Pizzeria', subtitle: 'Just how you want it.', cta: 'Grab a slice', link: '/menu?category=pizzeria', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.38.01-2.jpeg' },
];

const CATEGORY_CARDS = [
  { name: 'African', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.49-2.jpeg', link: '/menu?category=african' },
  { name: 'Bakery', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.38.04.jpeg', link: '/menu?category=bakery' },
  { name: 'Breakfast', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.56.jpeg', link: '/menu?category=breakfast' },
  { name: 'Chinese', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.53.jpeg', link: '/menu?category=chinese' },
  { name: 'Fast Food', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.37.50.jpeg', link: '/menu?category=fast-food' },
  { name: 'Pizzarie', image: 'https://www.megachicken.com.ng/wp-content/uploads/2024/06/WhatsApp-Image-2024-06-19-at-12.38.01-2.jpeg', link: '/menu?category=pizzeria' },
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

function SliderArrow({ direction, onClick }) {
  const isLeft = direction === 'left';
  return (
    <button onClick={onClick}
      className={`absolute ${isLeft ? 'left-4 md:left-6' : 'right-4 md:right-6'} top-1/2 -translate-y-1/2 z-10 text-white/70 hover:text-white transition-colors`}>
      {isLeft ? <ChevronLeft size={40} strokeWidth={1.5} /> : <ChevronRight size={40} strokeWidth={1.5} />}
    </button>
  );
}

function CardArrow({ direction, onClick }) {
  const isLeft = direction === 'left';
  return (
    <button onClick={onClick}
      className={`absolute ${isLeft ? '-left-5' : '-right-5'} top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white shadow-lg flex items-center justify-center text-gray-600 hover:text-gray-900 transition-colors`}>
      {isLeft ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
    </button>
  );
}

export default function HomePage() {
  const hero = useCarousel(HERO_SLIDES.length, 5000);
  const catCarousel = useCarousel(CATEGORY_CARDS.length, 5000);
  const arcadeCarousel = useCarousel(ARCADE_IMAGES.length, 3000);

  const visibleCats = [];
  for (let i = 0; i < 3; i++) visibleCats.push(CATEGORY_CARDS[(catCarousel.index + i) % CATEGORY_CARDS.length]);

  return (
    <div>

      {/* ══ 1. HERO CAROUSEL — full viewport ══ */}
      <section className="relative w-full" style={{ height: '100vh', minHeight: 500 }}>
        {HERO_SLIDES.map((slide, i) => (
          <div key={i} className="absolute inset-0 transition-opacity duration-500"
            style={{ opacity: hero.index === i ? 1 : 0, zIndex: hero.index === i ? 1 : 0 }}>
            <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${slide.image})` }} />
            <div className="absolute inset-0 bg-black/40" />
            <div className="absolute inset-0 flex items-center justify-center z-10"
              style={{ padding: '50px' }}>
              <div className="text-center w-full max-w-3xl">
                <h2 className="text-[40px] md:text-[60px] lg:text-[80px] font-bold text-white leading-none mb-6"
                  style={{ fontFamily: "'Playfair Display', serif" }}>
                  {slide.title}
                </h2>
                <p className="text-white/90 text-[15px] md:text-[17px] leading-relaxed mb-8">
                  {slide.subtitle}
                </p>
                <Link to={slide.link}
                  className="inline-block px-8 py-3 text-white text-sm font-medium tracking-wide border-2 border-white hover:bg-white hover:text-gray-900 transition-all">
                  {slide.cta}
                </Link>
              </div>
            </div>
          </div>
        ))}
        <SliderArrow direction="left" onClick={hero.prev} />
        <SliderArrow direction="right" onClick={hero.next} />
      </section>

      {/* ══ 2. EASIEST WAY TO ORDER ══ */}
      <section className="py-14 md:py-20 px-5 md:px-10" style={{ background: '#f5f5f5' }}>
        <div className="max-w-[1140px] mx-auto text-center">
          <h2 className="text-[28px] md:text-[36px] font-bold text-gray-900 mb-6"
            style={{ fontFamily: "'Playfair Display', serif" }}>
            Easiest way to place your order
          </h2>
          <a href={LOCATIONS[0].whatsapp} target="_blank" rel="noopener noreferrer"
            className="inline-block px-8 py-3 text-sm font-bold text-white rounded transition-colors mb-10"
            style={{ background: '#cf2e2e' }}>
            Chat With Us
          </a>
        </div>
      </section>

      {/* ══ 3. BANNER IMAGE ══ */}
      <section className="px-5 md:px-10 pb-10" style={{ background: '#f5f5f5' }}>
        <div className="max-w-[1140px] mx-auto">
          <img src={MC_BANNER} alt="Mega Chicken" className="w-full h-auto rounded-lg" />
        </div>
      </section>

      {/* ══ 4. FOOD OF THE ROYALS ══ */}
      <section className="py-14 md:py-20 px-5 md:px-10" style={{ background: '#fff' }}>
        <div className="max-w-[1100px] mx-auto flex flex-col md:flex-row items-start gap-8 md:gap-14">
          <div className="md:flex-1">
            <h2 className="text-[32px] md:text-[42px] font-bold leading-tight mb-5"
              style={{ fontFamily: "'Playfair Display', serif", color: '#cf2e2e' }}>
              Food Of The Royals
            </h2>
            <div className="space-y-4 text-gray-600 leading-relaxed text-[15px]">
              <p>At Mega Chicken, we celebrate global flavors brought to life by culinary masters. From international delights to local favorites, we have something to tantalize every taste bud.</p>
              <p>Each bite is a journey for your senses, a testament to the fresh, high-quality ingredients we use.</p>
              <p>Mega Chicken is more than fine dining — it's a family haven! Our "Fantasy Land" arcade bursts with games, keeping kids entertained for hours. It's the perfect place to create lasting memories.</p>
              <p className="font-semibold text-gray-800 uppercase tracking-wide text-sm pt-1">
                CRAVING A ROYAL FEAST? Be served as a royal at mega chicken.
              </p>
            </div>
          </div>
          <div className="md:w-[220px] shrink-0 flex justify-center md:justify-end md:pt-4">
            <img src={MC_LOGO} alt="Mega Chicken Logo" className="w-44 md:w-[200px] h-auto" />
          </div>
        </div>
      </section>

      {/* ══ 5. CATEGORY CAROUSEL — 3 visible, no gaps ══ */}
      <section className="py-10 px-5 md:px-10" style={{ background: '#fff' }}>
        <div className="max-w-[1100px] mx-auto relative px-8">
          <div className="grid grid-cols-3 gap-0">
            {visibleCats.map((cat, i) => (
              <Link key={cat.name + i} to={cat.link} className="group block overflow-hidden relative">
                <div className="aspect-[3/4]">
                  <img src={cat.image} alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="absolute bottom-0 left-0 right-0 py-3 text-center bg-black/50">
                  <span className="font-bold text-white text-sm md:text-base tracking-wide">{cat.name}</span>
                </div>
              </Link>
            ))}
          </div>
          <CardArrow direction="left" onClick={catCarousel.prev} />
          <CardArrow direction="right" onClick={catCarousel.next} />
        </div>
      </section>

      {/* ══ 6. 7TH CONTINENT RESTAURANT ══ */}
      <section className="py-14 md:py-20 px-5 md:px-10" style={{ background: '#f5f5f5' }}>
        <div className="max-w-[1100px] mx-auto text-center">
          <h2 className="text-[32px] md:text-[42px] font-bold mb-2"
            style={{ fontFamily: "'Playfair Display', serif", color: '#333' }}>
            7th Continent Restaurant
          </h2>
          <p className="text-gray-500 text-xs md:text-sm uppercase tracking-widest mb-1">
            Continental & Chinese, A La Carte Meals
          </p>
          <p className="text-gray-400 text-xs uppercase tracking-widest mb-8">
            opens between 11am and 10pm daily
          </p>
          <div className="aspect-video w-full rounded-lg overflow-hidden shadow-lg bg-black">
            <iframe className="w-full h-full"
              src="https://www.youtube.com/embed/gjFoPTl5Fng"
              title="7th Continent Restaurant"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen />
          </div>
        </div>
      </section>

      {/* ══ 7. CHAT TO ORDER BUTTONS ══ */}
      <section className="py-8 px-5 md:px-10" style={{ background: '#f5f5f5' }}>
        <div className="flex flex-wrap justify-center gap-4">
          {[
            { loc: LOCATIONS[2], label: 'Ikeja' },
            { loc: LOCATIONS[0], label: 'Ikota' },
          ].map(({ loc, label }) => (
            <a key={label} href={loc.whatsapp} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 font-bold rounded text-sm text-white transition-colors hover:opacity-90"
              style={{ background: '#cf2e2e' }}>
              <MessageCircle size={16} /> Chat to Order - {label}
            </a>
          ))}
        </div>
      </section>

      {/* ══ 8. LOCATIONS ══ */}
      <section className="py-14 md:py-20 px-5 md:px-10" style={{ background: '#fff' }}>
        <div className="max-w-[1140px] mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-[28px] md:text-[36px] font-bold leading-tight"
              style={{ fontFamily: "'Playfair Display', serif", color: '#333' }}>
              We have outlets nearby,
            </h2>
            <p className="text-gray-400 text-xs uppercase tracking-widest mt-2 font-medium">
              Find one closest to you
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {LOCATIONS.map((loc) => (
              <div key={loc.id} className="text-center">
                <h3 className="font-bold text-gray-900 text-sm md:text-base mb-3">{loc.name}</h3>
                <div className="rounded-lg overflow-hidden aspect-[4/3] mb-4">
                  <img src={loc.image} alt={loc.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex flex-col gap-2">
                  <a href={loc.whatsapp} target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 py-2 px-3 font-semibold rounded text-xs text-white transition-colors hover:opacity-90"
                    style={{ background: '#cf2e2e' }}>
                    <MessageCircle size={12} /> Chat to Order
                  </a>
                  <a href={loc.maps} target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 py-2 px-3 font-semibold rounded text-xs text-gray-700 border border-gray-300 hover:bg-gray-50 transition-colors">
                    <MapPin size={12} /> Locate on Map
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ 9. ARCADE CENTER ══ */}
      <section className="py-14 md:py-20" style={{ background: '#f5f5f5' }}>
        <div className="text-center px-5 md:px-10 mb-8">
          <h2 className="text-[28px] md:text-[36px] font-bold mb-2"
            style={{ fontFamily: "'Playfair Display', serif", color: '#333' }}>
            Arcade Center for Kiddies
          </h2>
          <p className="text-gray-500 text-xs uppercase tracking-widest font-medium">
            Location - Ikeja
          </p>
          <p className="text-gray-400 text-xs uppercase tracking-widest mt-1">
            opens between 11 AM and 10 PM daily every Friday to Sunday
          </p>
          <p className="text-gray-400 text-xs uppercase tracking-widest">
            Also open during all holidays
          </p>
        </div>

        <div className="relative max-w-[1100px] mx-auto px-5 md:px-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-0 overflow-hidden rounded-lg">
            {[0, 1, 2, 3].map((offset) => {
              const idx = (arcadeCarousel.index + offset) % ARCADE_IMAGES.length;
              return (
                <div key={offset} className="aspect-[3/4]">
                  <img src={ARCADE_IMAGES[idx]} alt={`Arcade ${idx + 1}`} className="w-full h-full object-cover" />
                </div>
              );
            })}
          </div>
          <SliderArrow direction="left" onClick={arcadeCarousel.prev} />
          <SliderArrow direction="right" onClick={arcadeCarousel.next} />
        </div>
      </section>
    </div>
  );
}
