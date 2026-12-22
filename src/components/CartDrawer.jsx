import { useNavigate } from 'react-router-dom';
import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

const formatPrice = (n) => `\u20A6${Number(n || 0).toLocaleString()}`;

export default function CartDrawer() {
  const navigate = useNavigate();
  const { items, isOpen, itemCount, subtotal, closeCart, removeItem, updateQuantity, clearCart } = useCart();

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-50" onClick={closeCart} />
      <div className="fixed top-0 right-0 h-full w-full max-w-md bg-white z-50 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100" style={{ background: '#FFC107' }}>
          <div className="flex items-center gap-2">
            <ShoppingBag size={20} className="text-gray-900" />
            <h2 className="font-bold text-lg text-gray-900">Your Order</h2>
            <span className="text-xs bg-[#cf2e2e] text-white font-bold px-2 py-0.5 rounded-full">
              {itemCount}
            </span>
          </div>
          <button onClick={closeCart} className="p-2 hover:bg-black/10 rounded-lg transition-colors">
            <X size={20} className="text-gray-900" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <ShoppingBag size={48} className="text-gray-200 mb-4" />
              <p className="text-gray-500 font-semibold mb-1">Your cart is empty</p>
              <p className="text-gray-400 text-sm">Browse our menu to add items</p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex gap-3 p-3 bg-[#fdf6e3] rounded-xl">
                  {item.image && (
                    <img src={item.image} alt={item.name} className="w-16 h-16 rounded-lg object-cover shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-gray-900 truncate">{item.name}</p>
                    <p className="text-[#cf2e2e] font-bold text-sm mt-0.5">{formatPrice(item.price)}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-7 h-7 rounded-lg bg-white border border-gray-200 flex items-center justify-center hover:border-[#cf2e2e] transition-colors">
                        <Minus size={12} />
                      </button>
                      <span className="text-sm font-bold w-6 text-center">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-7 h-7 rounded-lg bg-white border border-gray-200 flex items-center justify-center hover:border-[#cf2e2e] transition-colors">
                        <Plus size={12} />
                      </button>
                      <button onClick={() => removeItem(item.id)}
                        className="ml-auto p-1.5 text-gray-400 hover:text-red-500 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-gray-100 px-5 py-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-500 text-sm">Subtotal</span>
              <span className="font-bold text-lg text-gray-900">{formatPrice(subtotal)}</span>
            </div>
            <button
              onClick={() => { closeCart(); navigate('/checkout'); }}
              className="w-full py-3.5 bg-[#cf2e2e] hover:bg-[#a82424] text-white font-bold rounded-xl transition-all text-sm"
            >
              Proceed to Checkout
            </button>
            <button onClick={clearCart}
              className="w-full py-2.5 text-gray-400 hover:text-red-500 text-xs font-medium transition-colors">
              Clear Cart
            </button>
          </div>
        )}
      </div>
    </>
  );
}
