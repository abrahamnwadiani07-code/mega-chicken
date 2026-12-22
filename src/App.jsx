import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import ScrollToTop from './components/ScrollToTop';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import HomePage from './pages/HomePage';
import MenuPage from './pages/MenuPage';
import AboutPage from './pages/AboutPage';
import LocationsPage from './pages/LocationsPage';
import ContactPage from './pages/ContactPage';
import CheckoutPage from './pages/CheckoutPage';
import PaystackCallbackPage from './pages/PaystackCallbackPage';
import SimpleCheckout from './checkout/SimpleCheckout';

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Toaster
        position="top-center"
        toastOptions={{
          style: { fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 600 },
        }}
      />
      <Navbar />
      <CartDrawer />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/locations" element={<LocationsPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/bfm-checkout" element={<SimpleCheckout />} />
        <Route path="/ng/order-confirmed/:orderId" element={<PaystackCallbackPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
      <Routes>
        <Route path="/bfm-checkout" element={null} />
        <Route path="/ng/order-confirmed/:orderId" element={null} />
        <Route path="*" element={<Footer />} />
      </Routes>
    </>
  );
}
