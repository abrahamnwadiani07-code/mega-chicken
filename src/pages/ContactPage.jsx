import { useState } from 'react';
import { Phone, Mail, Clock, Send, MessageCircle, MapPin } from 'lucide-react';
import { LOCATIONS } from '../data/locations';
import toast from 'react-hot-toast';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error('Please fill in all required fields');
      return;
    }
    setSending(true);
    await new Promise((r) => setTimeout(r, 1500));
    toast.success('Message sent! We will get back to you shortly.');
    setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    setSending(false);
  };

  return (
    <div className="min-h-screen pt-16 md:pt-[72px]" style={{ background: '#fff' }}>
      {/* Title */}
      <div style={{ background: '#cf2e2e' }} className="py-10 md:py-14 px-5 md:px-10 text-center">
        <h1 className="text-[40px] md:text-[52px] font-black text-[#FFC107]"
          style={{ fontFamily: 'Playfair Display, serif' }}>
          Contact Us
        </h1>
        <p className="text-white/80 text-base mt-1">We'd love to hear from you</p>
      </div>

      <div className="max-w-[900px] mx-auto px-5 md:px-10 py-10 md:py-14">
        <div className="grid md:grid-cols-2 gap-10">
          {/* Contact Form */}
          <div>
            <h2 className="text-[24px] font-black text-gray-900 mb-5"
              style={{ fontFamily: 'Playfair Display, serif' }}>
              Send Us a Message
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Name *</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded text-sm outline-none focus:border-[#cf2e2e]"
                  placeholder="Your name" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Email *</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded text-sm outline-none focus:border-[#cf2e2e]"
                  placeholder="you@example.com" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Phone</label>
                <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded text-sm outline-none focus:border-[#cf2e2e]"
                  placeholder="+234..." />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Subject</label>
                <input type="text" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded text-sm outline-none focus:border-[#cf2e2e]"
                  placeholder="How can we help?" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Message *</label>
                <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={5}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded text-sm outline-none focus:border-[#cf2e2e] resize-none"
                  placeholder="Tell us what you need..." />
              </div>
              <button type="submit" disabled={sending}
                className="flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-bold text-white rounded disabled:opacity-50 transition-all"
                style={{ background: '#cf2e2e' }}>
                {sending ? 'Sending...' : <><Send size={14} /> Send Message</>}
              </button>
            </form>
          </div>

          {/* Contact Info + Locations */}
          <div>
            <h2 className="text-[24px] font-black text-gray-900 mb-5"
              style={{ fontFamily: 'Playfair Display, serif' }}>
              Get In Touch
            </h2>
            <div className="space-y-4 mb-8">
              <div className="flex items-start gap-3">
                <MapPin size={18} className="text-[#cf2e2e] shrink-0 mt-0.5" />
                <p className="text-sm text-gray-700">Multiple locations across Lagos, Nigeria</p>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={18} className="text-[#cf2e2e] shrink-0" />
                <p className="text-sm text-gray-700">info@megachicken.com.ng</p>
              </div>
              <div className="flex items-center gap-3">
                <Clock size={18} className="text-[#cf2e2e] shrink-0" />
                <p className="text-sm text-gray-700">Daily: 10:00 AM - 10:00 PM</p>
              </div>
            </div>

            <h3 className="font-bold text-sm text-gray-900 uppercase tracking-wider mb-3">Order via WhatsApp</h3>
            <div className="space-y-2">
              {LOCATIONS.map((loc) => (
                <a key={loc.id} href={loc.whatsapp} target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg border border-gray-200 hover:border-[#cf2e2e]/30 transition-colors">
                  <div className="flex items-center gap-2">
                    <MessageCircle size={16} className="text-green-600" />
                    <span className="text-sm font-semibold text-gray-800">{loc.name}</span>
                  </div>
                  <span className="text-xs text-gray-500">{loc.phone}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
