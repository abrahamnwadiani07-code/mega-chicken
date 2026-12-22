import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Youtube } from 'lucide-react';
import { BRAND } from '../data/brand';

export default function Footer() {
  return (
    <footer className="bg-[#fdf6e3] border-t border-[#e5d9b8]">
      <div className="max-w-[1100px] mx-auto px-5 md:px-10 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Logo */}
          <div>
            <img
              src="https://www.megachicken.com.ng/wp-content/uploads/2023/03/log.png"
              alt="Mega Chicken"
              className="h-14 w-auto mb-2"
            />
            <p className="text-sm italic" style={{ color: '#cf2e2e' }}>Food of the Royals</p>
          </div>

          {/* Outlets */}
          <div>
            <div className="space-y-2">
              <Link to="/locations" className="block text-sm text-gray-700 hover:text-[#cf2e2e] transition-colors">Ikota, Lekki Outlet</Link>
              <Link to="/locations" className="block text-sm text-gray-700 hover:text-[#cf2e2e] transition-colors">Elf, Lekki Outlet</Link>
              <Link to="/locations" className="block text-sm text-gray-700 hover:text-[#cf2e2e] transition-colors">Ikeja Outlet</Link>
              <Link to="/locations" className="block text-sm text-gray-700 hover:text-[#cf2e2e] transition-colors">Festac Outlet</Link>
            </div>
          </div>

          {/* Links */}
          <div>
            <div className="space-y-2">
              <Link to="/about" className="block text-sm text-gray-700 hover:text-[#cf2e2e] transition-colors font-semibold">7th Continent</Link>
              <Link to="/about" className="block text-sm text-gray-700 hover:text-[#cf2e2e] transition-colors">About us</Link>
              <Link to="/contact" className="block text-sm text-gray-700 hover:text-[#cf2e2e] transition-colors">Contact</Link>
              <Link to="/menu" className="block text-sm text-gray-700 hover:text-[#cf2e2e] transition-colors">Our Menu</Link>
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="font-bold text-sm text-gray-900 mb-3">Newsletter</h3>
            <div className="flex">
              <input
                type="email"
                placeholder="Email"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-l-lg text-sm outline-none focus:border-[#cf2e2e] bg-white"
              />
              <button className="px-4 py-2 bg-white border border-l-0 border-gray-300 rounded-r-lg text-xs font-bold text-gray-700 hover:bg-gray-50 transition-colors uppercase">
                Subscribe
              </button>
            </div>
            <div className="flex gap-3 mt-4">
              {[
                { icon: Facebook, href: BRAND.socials.facebook },
                { icon: Twitter, href: BRAND.socials.twitter },
                { icon: Instagram, href: BRAND.socials.instagram },
                { icon: Youtube, href: BRAND.socials.youtube },
              ].map(({ icon: Icon, href }, i) => (
                <a key={i} href={href} target="_blank" rel="noopener noreferrer"
                  className="text-gray-500 hover:text-[#cf2e2e] transition-colors">
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#e5d9b8] flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-500">
            &copy; {new Date().getFullYear()} Mega Chicken Restaurants. All Rights Reserved.
          </p>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-400">Powered by</span>
            <a href="https://www.bestfoodmarket.com" target="_blank" rel="noopener noreferrer"
              className="text-xs font-bold text-gray-400 hover:text-[#cf2e2e] transition-colors">
              BestFoodMarket
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
