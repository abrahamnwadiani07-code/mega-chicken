import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Youtube } from 'lucide-react';
import { BRAND } from '../data/brand';

export default function Footer() {
  return (
    <footer style={{ background: '#32373c' }}>
      <div className="max-w-[1100px] mx-auto px-5 md:px-10 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Logo */}
          <div>
            <img
              src="https://www.megachicken.com.ng/wp-content/uploads/2023/03/log.png"
              alt="Mega Chicken"
              className="h-14 w-auto mb-2"
            />
            <p className="text-sm italic text-[#cf2e2e]">Food of the Royals</p>
          </div>

          {/* Outlets */}
          <div>
            <div className="space-y-2">
              <Link to="/locations" className="block text-sm text-gray-400 hover:text-[#FFC107] transition-colors">Ikota / Elf, Lekki</Link>
              <Link to="/locations" className="block text-sm text-gray-400 hover:text-[#FFC107] transition-colors">Ikeja</Link>
              <Link to="/locations" className="block text-sm text-gray-400 hover:text-[#FFC107] transition-colors">Festac</Link>
            </div>
          </div>

          {/* Links */}
          <div>
            <div className="space-y-2">
              <span className="block text-sm text-white font-semibold">7th Continent</span>
              <Link to="/about" className="block text-sm text-gray-400 hover:text-[#FFC107] transition-colors">About us</Link>
              <Link to="/contact" className="block text-sm text-gray-400 hover:text-[#FFC107] transition-colors">Careers</Link>
              <Link to="/menu" className="block text-sm text-gray-400 hover:text-[#FFC107] transition-colors">Our Menu</Link>
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="font-bold text-sm text-white mb-3">Newsletter</h3>
            <div className="flex">
              <input
                type="email"
                placeholder="Email"
                className="flex-1 px-3 py-2 rounded-l-lg text-sm outline-none text-gray-800 placeholder-gray-400"
                style={{ background: '#fdf6e3', border: '1px solid #e5d9b8' }}
              />
              <button className="px-4 py-2 rounded-r-lg text-xs font-bold text-gray-700 hover:opacity-80 transition-colors uppercase"
                style={{ background: '#fdf6e3', border: '1px solid #e5d9b8', borderLeft: 'none' }}>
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
                  className="text-gray-500 hover:text-[#FFC107] transition-colors">
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-700 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-500">
            &copy; {new Date().getFullYear()} Mega Chicken Restaurants. All Rights Reserved.
          </p>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-600">Powered by</span>
            <a href="https://www.bestfoodmarket.com" target="_blank" rel="noopener noreferrer"
              className="text-xs font-bold text-gray-500 hover:text-[#FFC107] transition-colors">
              BestFoodMarket
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
