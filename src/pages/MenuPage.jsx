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
    <div className="min-h-screen pt-16 md:pt-[72px]"
      style={{ background: '#faf6ef url("https://www.megachicken.com.ng/wp-content/uploads/2024/06/food-and-drinks-doddle.jpeg") center/cover fixed' }}>

      {/* Yellow banner with "Menu" */}
      <div style={{ background: '#FFC107' }} className="py-4 text-center">
        <h1 className="text-[28px] md:text-[36px] font-bold text-gray-900"
          style={{ fontFamily: "'Playfair Display', serif" }}>
          Menu
        </h1>
      </div>

      {/* There's a meal for you */}
      <div className="py-10 md:py-14 px-5 text-center">
        <h2 className="text-[28px] md:text-[38px] font-bold text-gray-900 mb-3"
          style={{ fontFamily: "'Playfair Display', serif" }}>
          There's a meal for you
        </h2>
        <p className="text-gray-600 text-sm md:text-base">
          Select your craving from our wide array of belly satisfying meals
        </p>
        <div className="w-24 h-[2px] bg-gray-300 mx-auto mt-5" />
      </div>

      {/* Category Tabs — red pill for active, text for others */}
      <div className="px-4 mb-8">
        <div className="max-w-[1100px] mx-auto flex flex-wrap justify-center gap-2 md:gap-4">
          {MENU_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCat(cat.id)}
              className="px-5 md:px-7 py-2.5 text-xs md:text-sm font-bold uppercase tracking-wider transition-all rounded"
              style={{
                background: activeCat === cat.id ? '#cf2e2e' : 'transparent',
                color: activeCat === cat.id ? '#fff' : '#cf2e2e',
              }}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Category intro */}
      <div className="max-w-[1200px] mx-auto px-5 md:px-10 mb-6">
        {CATEGORY_INTROS[activeCat] && (
          <p className="text-gray-800 text-base md:text-lg font-semibold">{CATEGORY_INTROS[activeCat]}</p>
        )}
      </div>

      {/* Menu Items — 4-column grid with images like original */}
      <div className="max-w-[1200px] mx-auto px-5 md:px-10 pb-14">
        {filtered.length === 0 ? (
          <p className="text-center text-gray-400 py-10">No items in this category</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-8">
            {filtered.map((item) => (
              <div key={item.id}>
                <p className="text-gray-800 text-sm font-medium mb-2 min-h-[40px]">{item.name}</p>
                {item.image && (
                  <div className="aspect-[4/3] rounded-lg overflow-hidden mb-3">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                )}
                <button
                  onClick={() => setSelectedItem(item)}
                  className="w-full py-2.5 text-xs font-bold text-white uppercase tracking-wider rounded transition-all hover:opacity-90"
                  style={{ background: '#cf2e2e' }}
                >
                  ORDER NOW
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
