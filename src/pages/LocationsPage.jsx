import { MessageCircle, MapPin } from 'lucide-react';
import { LOCATIONS } from '../data/locations';

export default function LocationsPage() {
  return (
    <div className="min-h-screen pt-16 md:pt-[72px]" style={{ background: '#fff' }}>
      {/* Header — simple, centered like original */}
      <div className="py-10 md:py-14 px-5 md:px-10 text-center">
        <h1 className="text-[36px] md:text-[48px] font-bold text-gray-900"
          style={{ fontFamily: "'Playfair Display', serif" }}>
          Visit or Order from any of our locations
        </h1>
      </div>

      {/* All 4 locations as cards */}
      <div className="max-w-[1100px] mx-auto px-5 md:px-10 pb-14">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {LOCATIONS.map((loc) => (
            <div key={loc.id} className="text-center">
              <h3 className="font-bold text-gray-900 text-sm md:text-base mb-3">{loc.name}</h3>
              <div className="rounded-xl overflow-hidden aspect-[4/3] mb-4">
                <img src={loc.image} alt={loc.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex flex-col gap-2">
                <a href={loc.whatsapp} target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 font-semibold rounded text-xs text-white transition-colors hover:opacity-90"
                  style={{ background: '#cf2e2e' }}>
                  <MessageCircle size={13} /> Chat to Order
                </a>
                <a href={loc.maps} target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 font-semibold rounded text-xs text-gray-700 border border-gray-300 hover:bg-gray-50 transition-colors">
                  <MapPin size={13} /> Locate on Map
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
