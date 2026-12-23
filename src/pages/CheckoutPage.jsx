import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';

const formatPrice = (n) => `\u20A6${Number(n || 0).toLocaleString()}`;
const VENDOR_ID = 'dacd1356-9196-4f72-9aea-14bd619d2783';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, itemCount, subtotal, removeItem, updateQuantity } = useCart();

  if (itemCount === 0) {
    return (
      <div className="min-h-screen pt-[72px] flex flex-col items-center justify-center px-4" style={{ background: '#fdf6e3' }}>
        <ShoppingBag size={48} className="text-gray-300 mb-4" />
        <p className="text-gray-900 font-bold text-lg mb-2">Your cart is empty</p>
        <p className="text-gray-400 text-sm mb-6">Browse our menu to add items</p>
        <button onClick={() => navigate('/menu')}
          className="px-6 py-2.5 text-white font-bold rounded text-sm"
          style={{ background: '#cf2e2e' }}>
          Browse Menu
        </button>
      </div>
    );
  }

  const handleCheckout = () => {
    const vendorId = VENDOR_ID || items[0]?.vendor_id || '';
    const cartData = {
      cart: items.map((i) => ({
        id: i.id, name: i.name, price: Number(i.price), image_url: i.image || '',
        quantity: i.quantity || 1, vendor_id: vendorId, vendor_name: 'Mega Chicken',
      })),
      vendorId, vendorName: 'Mega Chicken', orderType: 'meal',
    };
    localStorage.setItem('bfm_cart_meals', JSON.stringify(cartData));
    navigate('/bfm-checkout');
  };

  return (
    <div className="min-h-screen pt-16 md:pt-[72px]" style={{ background: '#fdf6e3' }}>
      {/* Header */}
      <div style={{ background: '#cf2e2e' }} className="py-8 px-5 md:px-10">
        <div className="max-w-[700px] mx-auto flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-1.5 hover:bg-white/10 rounded transition-colors">
            <ArrowLeft size={20} className="text-white/80" />
          </button>
          <div>
            <h1 className="text-[24px] font-black text-[#FFC107]" style={{ fontFamily: 'Playfair Display, serif' }}>
              Review Your Order
            </h1>
            <p className="text-white/60 text-sm">{itemCount} item{itemCount !== 1 ? 's' : ''} from Mega Chicken</p>
          </div>
        </div>
      </div>

      <div className="max-w-[700px] mx-auto px-5 md:px-10 py-8">
        {/* Items */}
        <div className="bg-white rounded-xl border border-[#e5d9b8] overflow-hidden mb-5">
          {items.map((item, idx) => (
            <div key={item.id} className={`flex gap-4 p-4 ${idx < items.length - 1 ? 'border-b border-[#e5d9b8]' : ''}`}>
              {item.image && <img src={item.image} alt={item.name} className="w-16 h-16 rounded-lg object-cover shrink-0" />}
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-gray-900 text-sm">{item.name}</h3>
                <p className="text-sm mt-0.5" style={{ color: '#cf2e2e' }}>{formatPrice(item.price)}</p>
                <div className="flex items-center gap-2 mt-2">
                  <button onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="w-7 h-7 rounded bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-600 hover:border-[#cf2e2e]">
                    <Minus size={12} />
                  </button>
                  <span className="text-sm font-bold w-5 text-center">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="w-7 h-7 rounded bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-600 hover:border-[#cf2e2e]">
                    <Plus size={12} />
                  </button>
                  <span className="ml-auto font-black text-gray-900 text-sm">{formatPrice(item.price * item.quantity)}</span>
                  <button onClick={() => removeItem(item.id)} className="p-1 text-gray-400 hover:text-red-500">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="bg-white rounded-xl border border-[#e5d9b8] p-4 mb-5">
          <div className="flex justify-between items-center mb-2">
            <span className="text-gray-500 text-sm">Subtotal</span>
            <span className="font-bold text-gray-900">{formatPrice(subtotal)}</span>
          </div>
          <p className="text-xs text-gray-400 mb-3">Delivery fee calculated at checkout</p>
          <div className="border-t border-[#e5d9b8] pt-3 flex justify-between items-center">
            <span className="font-bold text-gray-900">Total</span>
            <span className="text-xl font-black text-gray-900">{formatPrice(subtotal)}</span>
          </div>
        </div>

        <button onClick={handleCheckout}
          className="w-full flex items-center justify-center gap-2 py-3.5 text-white font-bold rounded-lg text-sm shadow-lg"
          style={{ background: '#cf2e2e' }}>
          Proceed to Checkout <ArrowRight size={16} />
        </button>
        <button onClick={() => navigate('/menu')}
          className="w-full text-center mt-3 py-2.5 text-gray-400 hover:text-[#cf2e2e] text-sm font-medium transition-colors">
          Continue Shopping
        </button>
      </div>
    </div>
  );
}
