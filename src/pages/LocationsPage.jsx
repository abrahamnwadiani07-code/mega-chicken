import { useState, useCallback, useEffect } from 'react';
import { ChevronLeft, ChevronRight, MessageCircle, MapPin } from 'lucide-react';
import { LOCATIONS } from '../data/locations';

export default function LocationsPage() {
  const [index, setIndex] = useState(0);
  const next = useCallback(() => setIndex((i) => (i + 1) % LOCATIONS.length), []);
  const prev = useCallback(() => setIndex((i) => (i - 1 + LOCATIONS.length) % LOCATIONS.length), []);

  useEffect(() => {
    const t = setInterval(next, 5000);
    return () => clearInterval(t);
  }, [next]);

  const loc = LOCATIONS[index];

  return (
    <div className="min-h-screen pt-16 md:pt-[72px]" style={{ background: '#fdf6e3' }}>
      {/* Title */}
      <div style={{ background: '#cf2e2e' }} className="py-10 md:py-14 px-5 md:px-10 text-center">
        <h1 className="text-[40px] md:text-[52px] font-black text-[#FFC107]"
          style={{ fontFamily: 'Playfair Display, serif' }}>
          Our Locations
        </h1>
        <p className="text-white/80 text-base mt-1">Visit or Order from any of our locations</p>
      </div>

      {/* Location Carousel */}
      <div className="max-w-[700px] mx-auto px-5 md:px-10 py-10 md:py-14">
        <div className="relative">
          {/* Location Card */}
          <div className="text-center">
            <h2 className="text-[28px] md:text-[34px] font-black mb-4"
              style={{ fontFamily: 'Playfair Display, serif', color: '#cf2e2e' }}>
              {loc.name}
            </h2>
            <p className="text-gray-600 text-sm mb-2">{loc.address}</p>
            <p className="text-gray-500 text-sm mb-6">{loc.hours}</p>

            <div className="rounded-xl overflow-hidden aspect-[16/10] mb-6 border-[3px] border-[#FFC107]">
              <img src={loc.image} alt={loc.name} className="w-full h-full object-cover" />
            </div>

            {loc.features && (
              <div className="flex flex-wrap justify-center gap-2 mb-5">
                {loc.features.map((f) => (
                  <span key={f} className="text-xs font-semibold px-3 py-1 rounded-full"
                    style={{ background: '#FFC107', color: '#1a1a1a' }}>
                    {f}
                  </span>
                ))}
              </div>
            )}

            {loc.arcadeHours && (
              <p className="text-purple-600 text-sm font-semibold mb-5">
                Fantasy Land Arcade: {loc.arcadeHours}
              </p>
            )}

            <div className="flex gap-3 justify-center">
              <a href={loc.whatsapp} target="_blank" rel="noopener noreferrer"
                className="flex-1 max-w-[200px] flex items-center justify-center gap-2 py-3 font-bold rounded-lg text-sm text-white transition-all hover:opacity-90"
                style={{ background: '#cf2e2e' }}>
                <MessageCircle size={16} /> Chat to Order
              </a>
              <a href={loc.maps} target="_blank" rel="noopener noreferrer"
                className="flex-1 max-w-[200px] flex items-center justify-center gap-2 py-3 font-bold rounded-lg text-sm text-white transition-all hover:opacity-90"
                style={{ background: '#cf2e2e' }}>
                <MapPin size={16} /> Locate on Map
              </a>
            </div>

            <p className="text-gray-500 text-sm mt-3 font-semibold">Phone: {loc.phone}</p>
          </div>

          {/* Arrows */}
          <button onClick={prev}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 md:-translate-x-6 w-10 h-10 bg-white shadow-md rounded-full flex items-center justify-center hover:bg-gray-50 z-10">
            <ChevronLeft size={22} className="text-gray-600" />
          </button>
          <button onClick={next}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 md:translate-x-6 w-10 h-10 bg-white shadow-md rounded-full flex items-center justify-center hover:bg-gray-50 z-10">
            <ChevronRight size={22} className="text-gray-600" />
          </button>
        </div>

        {/* Dots */}
        <div className="flex justify-center gap-2 mt-6">
          {LOCATIONS.map((_, i) => (
            <button key={i} onClick={() => setIndex(i)}
              className={`w-2.5 h-2.5 rounded-full transition-all ${index === i ? 'bg-[#cf2e2e] scale-110' : 'bg-gray-300'}`} />
          ))}
        </div>
      </div>
    </div>
  );
}
