import { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2, ArrowRight, ShoppingBag } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'https://api.bestfoodmarket.com';

export default function PaystackCallbackPage() {
  const { orderId } = useParams();
  const [searchParams] = useSearchParams();
  const reference = searchParams.get('reference') || searchParams.get('trxref');

  const [status, setStatus] = useState('verifying');
  const [orderNumber, setOrderNumber] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!reference) {
      setStatus('failed');
      setErrorMsg('No payment reference found. If you completed payment, please contact support.');
      return;
    }

    fetch(`${API_BASE}/api/paystack/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Country-Code': 'NG' },
      body: JSON.stringify({ reference, order_id: orderId }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setStatus('success');
          setOrderNumber(data.data?.order_number || null);
        } else {
          setStatus('failed');
          setErrorMsg(data.error || 'Payment could not be verified.');
        }
      })
      .catch(() => {
        setStatus('failed');
        setErrorMsg('Could not connect to verify payment. Please contact support with reference: ' + reference);
      });
  }, [reference, orderId]);

  if (status === 'verifying') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-[#39b54a] animate-spin mx-auto mb-4" />
          <p className="text-gray-900 font-semibold text-lg">Verifying your payment...</p>
          <p className="text-gray-400 text-sm mt-1">Please wait, do not refresh.</p>
        </div>
      </div>
    );
  }

  if (status === 'failed') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <XCircle className="w-10 h-10 text-red-500" />
          </div>
          <h1 className="text-2xl font-black text-gray-900 mb-2">Payment Verification Failed</h1>
          <p className="text-gray-500 mb-6 text-sm leading-relaxed">{errorMsg}</p>
          {reference && (
            <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 text-left">
              <p className="text-xs text-gray-400 mb-1">Payment Reference</p>
              <p className="font-mono text-sm text-gray-900">{reference}</p>
            </div>
          )}
          <div className="flex flex-col gap-3">
            <Link to="/checkout" className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#39b54a] hover:bg-[#2d8f3c] text-white font-bold rounded-xl transition text-sm">
              Try Again
            </Link>
            <Link to="/" className="text-gray-400 hover:text-gray-600 text-sm">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 bg-[#39b54a]/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10 text-[#39b54a]" />
        </div>
        <h1 className="text-3xl font-black text-gray-900 mb-2">Order Confirmed!</h1>
        <p className="text-gray-500 mb-6 text-sm leading-relaxed">
          Payment received. We're preparing your order now and will notify you when it's on the way.
        </p>
        <div className="bg-white rounded-2xl border border-gray-200 p-5 mb-6 text-left space-y-3">
          {orderNumber && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-400">Order Number</span>
              <span className="font-mono font-bold text-[#39b54a]">{orderNumber}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-400">Payment</span>
            <span className="text-[#39b54a] font-semibold">Confirmed</span>
          </div>
          {reference && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-400">Reference</span>
              <span className="font-mono text-xs text-gray-500">{reference.slice(0, 20)}...</span>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-3">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#39b54a] hover:bg-[#2d8f3c] text-white font-bold rounded-xl transition text-sm"
          >
            Back to Mega Chicken <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/menu" className="text-gray-400 hover:text-gray-600 text-sm flex items-center justify-center gap-1">
            <ShoppingBag className="w-3.5 h-3.5" /> Continue Shopping
          </Link>
        </div>
        <div className="flex items-center justify-center gap-2 mt-6 pt-4 border-t border-gray-100">
          <span className="text-[10px] text-gray-400">Powered by</span>
          <a href="https://www.bestfoodmarket.com" target="_blank" rel="noopener noreferrer"
            className="text-xs font-bold text-gray-400 hover:text-[#39b54a] transition-colors">
            BestFoodMarket
          </a>
        </div>
      </div>
    </div>
  );
}
