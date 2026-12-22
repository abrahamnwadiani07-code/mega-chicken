import { useState } from 'react';
import { X, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

const formatPrice = (n) => `\u20A6${Number(n || 0).toLocaleString()}`;

export default function ItemModal({ item, onClose }) {
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();

  if (!item) return null;

  const handleAdd = () => {
    addItem({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      category: item.category,
      quantity,
    });
    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-50" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
          {item.image && (
            <div className="relative h-56 shrink-0">
              <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
              <button onClick={onClose}
                className="absolute top-3 right-3 w-9 h-9 bg-white/90 backdrop-blur rounded-full flex items-center justify-center hover:bg-white transition-colors">
                <X size={18} />
              </button>
            </div>
          )}
          <div className="p-6 flex-1 overflow-y-auto">
            <span className="text-xs font-semibold text-[#cf2e2e] uppercase tracking-wider">
              {item.category?.replace('-', ' ')}
            </span>
            <h2 className="text-xl font-bold text-gray-900 mt-1">{item.name}</h2>
            <p className="text-gray-500 text-sm mt-2 leading-relaxed">{item.description}</p>
            <p className="text-2xl font-black text-gray-900 mt-4">{formatPrice(item.price)}</p>
          </div>
          <div className="border-t border-gray-100 px-6 py-4 flex items-center gap-4">
            <div className="flex items-center gap-3 bg-[#fdf6e3] rounded-xl px-3 py-2">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center hover:border-[#cf2e2e]">
                <Minus size={14} />
              </button>
              <span className="font-bold text-lg w-8 text-center">{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)}
                className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center hover:border-[#cf2e2e]">
                <Plus size={14} />
              </button>
            </div>
            <button onClick={handleAdd}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#cf2e2e] hover:bg-[#a82424] text-white font-bold rounded-xl transition-all text-sm">
              <ShoppingBag size={16} />
              Add - {formatPrice(item.price * quantity)}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
