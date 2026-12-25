import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ShoppingBag, ChevronDown } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { LOCATIONS } from '../data/locations';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { itemCount, toggleCart } = useCart();
  const location = useLocation();
  const dropdownRef = useRef(null);
  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); setOrderOpen(false); }, [location.pathname]);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setOrderOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // On homepage: transparent until scrolled. On other pages: always white.
  const transparent = isHome && !scrolled && !mobileOpen;
  const linkColor = transparent ? 'text-white' : 'text-gray-700';
  const iconColor = transparent ? 'text-white' : 'text-gray-600';

  return (
    <>
      <nav
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
        style={{
          background: transparent ? 'transparent' : 'rgba(255,255,255,0.98)',
          backdropFilter: transparent ? 'none' : 'blur(8px)',
          boxShadow: scrolled ? '0 2px 12px rgba(0,0,0,0.08)' : 'none',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-[72px]">
            {/* Logo */}
            <Link to="/" className="shrink-0">
              <img
                src="https://www.megachicken.com.ng/wp-content/uploads/2023/03/log.png"
                alt="Mega Chicken"
                className="h-12 md:h-14 w-auto"
              />
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-6">
              <Link to="/menu" className={`text-sm font-semibold ${linkColor} hover:text-[#FFC107] transition-colors`}>
                Our Menu
              </Link>
              <Link to="/about" className={`text-sm font-semibold ${linkColor} hover:text-[#FFC107] transition-colors`}>
                About us
              </Link>
              <Link to="/contact" className={`text-sm font-semibold ${linkColor} hover:text-[#FFC107] transition-colors`}>
                Careers
              </Link>
            </div>

            {/* Right Side */}
            <div className="flex items-center gap-3">
              {/* ORDER NOW dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setOrderOpen(!orderOpen)}
                  className="hidden md:inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#fdf6e3] hover:bg-[#FFC107]/30 border border-[#e5d9b8] text-gray-800 text-sm font-bold rounded-lg transition-all"
                >
                  ORDER NOW <ChevronDown size={14} className={`transition-transform ${orderOpen ? 'rotate-180' : ''}`} />
                </button>
                {orderOpen && (
                  <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50">
                    <div className="p-3 bg-[#cf2e2e] text-white text-center text-xs font-bold uppercase tracking-wider">
                      Chat to Order via WhatsApp
                    </div>
                    {LOCATIONS.map((loc) => (
                      <a
                        key={loc.id}
                        href={loc.whatsapp}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between px-4 py-3 hover:bg-[#FFC107]/10 border-b border-gray-50 transition-colors"
                      >
                        <span className="text-sm font-semibold text-gray-800">{loc.name}</span>
                        <span className="text-xs text-gray-500">{loc.phone}</span>
                      </a>
                    ))}
                    <Link
                      to="/menu"
                      className="block text-center px-4 py-3 bg-[#FFC107] text-gray-900 text-sm font-bold hover:bg-[#e5ac00] transition-colors"
                    >
                      Order Online
                    </Link>
                  </div>
                )}
              </div>

              {/* Cart */}
              <button
                onClick={toggleCart}
                className={`relative p-2 ${iconColor} hover:text-[#FFC107] transition-colors`}
              >
                <ShoppingBag size={22} />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#cf2e2e] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </button>

              {/* Mobile menu toggle */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className={`md:hidden p-2 ${iconColor} hover:text-[#FFC107]`}
              >
                {mobileOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden bg-white border-t border-gray-100">
            <div className="px-4 py-3 space-y-1">
              {[
                { label: 'Our Menu', path: '/menu' },
                { label: 'About us', path: '/about' },
                { label: 'Careers', path: '/contact' },
              ].map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="block px-4 py-3 rounded-lg text-sm font-semibold text-gray-700 hover:bg-[#FFC107]/10 hover:text-[#cf2e2e] transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-2 border-t border-gray-100 mt-2">
                <p className="px-4 py-2 text-xs font-bold text-[#cf2e2e] uppercase tracking-wider">Order via WhatsApp</p>
                {LOCATIONS.map((loc) => (
                  <a
                    key={loc.id}
                    href={loc.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-4 py-2.5 text-sm text-gray-700 hover:bg-[#FFC107]/10 rounded-lg"
                  >
                    <span className="font-semibold">{loc.name}</span>
                    <span className="text-xs text-gray-400">{loc.phone}</span>
                  </a>
                ))}
              </div>
              <Link
                to="/menu"
                className="block text-center mt-2 px-4 py-3 bg-[#FFC107] hover:bg-[#e5ac00] text-gray-900 text-sm font-bold rounded-xl transition-all"
              >
                Order Online
              </Link>
            </div>
          </div>
        )}
      </nav>
    </>
  );
}
