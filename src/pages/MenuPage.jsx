import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { MENU_ITEMS, MENU_CATEGORIES } from '../data/menuItems';
import { useCart } from '../context/CartContext';
import ItemModal from '../components/ItemModal';

const formatPrice = (n) => `\u20A6${Number(n || 0).toLocaleString()}`;

const CATEGORY_INTROS = {
  african: 'Experience the rich and vibrant flavors of Africa in every bite.',
  'fast-food': 'Quick bites, big delights \u2013 satisfy your cravings with our fast food menu.',
  chinese: 'Savor authentic Chinese cuisine that will take your taste buds on a culinary journey.',
  bakery: 'Freshly baked delights that will sweeten up your day.',
  pizzeria: 'Define happiness with our mouth-watering pizzas.',
  breakfast: 'Start your day off right with our delicious breakfast options!',
};

export default function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initCat = searchParams.get('category') || 'african';
  const [activeCat, setActiveCat] = useState(initCat);
  const [selectedItem, setSelectedItem] = useState(null);
  const { itemCount, subtotal, openCart } = useCart();

  const handleCat = (id) => {
    setActiveCat(id);
    setSearchParams({ category: id });
  };

  const filtered = MENU_ITEMS.filter((item) => item.category === activeCat);

  return (
    <div className="min-h-screen pt-16 md:pt-[72px]" style={{ background: '#fff' }}>
      {/* Header — simple, centered, white bg like original */}
      <div className="py-10 md:py-14 px-5 md:px-10 text-center" style={{ background: '#fff' }}>
        <h1 className="text-[36px] md:text-[48px] font-bold text-gray-900"
          style={{ fontFamily: "'Playfair Display', serif" }}>
          Menu
        </h1>
        <p className="text-gray-600 text-base md:text-lg mt-2">There's a meal for you</p>
        <p className="text-gray-400 text-sm mt-1">Select your craving from our wide array of belly satisfying meals</p>
      </div>

      {/* Category Tabs */}
      <div className="sticky top-16 md:top-[72px] z-30 bg-white border-b border-gray-200">
        <div className="max-w-[900px] mx-auto px-4 overflow-x-auto scrollbar-hide">
          <div className="flex justify-center gap-0 min-w-max">
            {MENU_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleCat(cat.id)}
                className="px-5 md:px-7 py-3.5 text-sm font-semibold uppercase tracking-wider transition-all border-b-[3px] whitespace-nowrap"
                style={{
                  borderColor: activeCat === cat.id ? '#cf2e2e' : 'transparent',
                  color: activeCat === cat.id ? '#cf2e2e' : '#888',
                  background: 'transparent',
                }}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Menu Items — stacked list like original */}
      <div className="max-w-[800px] mx-auto px-5 md:px-10 py-8">
        {/* Category intro */}
        {CATEGORY_INTROS[activeCat] && (
          <p className="text-gray-500 text-sm italic mb-6 text-center">{CATEGORY_INTROS[activeCat]}</p>
        )}

        {filtered.length === 0 ? (
          <p className="text-center text-gray-400 py-10">No items in this category</p>
        ) : (
          <div>
            {filtered.map((item) => (
              <div key={item.id} className="py-5 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900 text-[15px] leading-snug">{item.name}</h3>
                {item.description && (
                  <p className="text-gray-400 text-sm mt-1 leading-relaxed">{item.description}</p>
                )}
                <button
                  onClick={() => setSelectedItem(item)}
                  className="mt-3 px-5 py-2 text-xs font-bold text-white rounded transition-all hover:opacity-90"
                  style={{ background: '#17a2b8' }}
                >
                  Order Now
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Floating cart bar */}
      {itemCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 md:bottom-6 md:left-auto md:right-6 md:w-auto z-40">
          <button onClick={openCart}
            className="w-full md:w-auto flex items-center justify-between gap-4 px-5 py-3.5 text-white rounded-2xl shadow-2xl"
            style={{ background: '#cf2e2e' }}>
            <div className="flex items-center gap-2">
              <ShoppingBag size={18} className="text-[#FFC107]" />
              <span className="font-bold text-sm">{itemCount} item{itemCount !== 1 ? 's' : ''}</span>
            </div>
            <span className="font-black">{formatPrice(subtotal)}</span>
          </button>
        </div>
      )}

      {selectedItem && <ItemModal item={selectedItem} onClose={() => setSelectedItem(null)} />}
    </div>
  );
}
