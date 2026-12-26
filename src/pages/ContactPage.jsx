export default function ContactPage() {
  return (
    <div className="min-h-screen pt-16 md:pt-[72px]" style={{ background: '#fff' }}>
      {/* Header */}
      <div className="py-10 md:py-14 px-5 md:px-10 text-center">
        <h1 className="text-[36px] md:text-[48px] font-bold text-gray-900"
          style={{ fontFamily: "'Playfair Display', serif" }}>
          Careers
        </h1>
      </div>

      {/* Content — matches original */}
      <div className="max-w-[700px] mx-auto px-5 md:px-10 pb-20 text-center">
        <h2 className="text-[24px] md:text-[30px] font-bold text-gray-800 mb-4"
          style={{ fontFamily: "'Playfair Display', serif" }}>
          Shape the Future of Flavor
        </h2>
        <p className="text-gray-600 text-[15px] md:text-base leading-relaxed mb-8">
          Unleash your potential at Mega Chicken. Explore exciting opportunities & apply today!
        </p>

        <div className="py-8 px-6 rounded-xl" style={{ background: '#f5f5f5' }}>
          <h3 className="font-bold text-gray-900 text-base mb-3">Application Procedure:</h3>
          <p className="text-gray-600 text-sm mb-5">
            Send Resume to <span className="font-semibold text-gray-900">recruitment@megachicken.com.ng</span>
          </p>
          <a href="mailto:recruitment@megachicken.com.ng"
            className="inline-block px-8 py-3 text-sm font-bold text-white rounded transition-colors hover:opacity-90"
            style={{ background: '#cf2e2e' }}>
            Send resume
          </a>
        </div>
      </div>
    </div>
  );
}
