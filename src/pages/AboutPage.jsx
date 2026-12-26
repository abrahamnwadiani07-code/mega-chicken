import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <div className="min-h-screen pt-16 md:pt-[72px]" style={{ background: '#fff' }}>
      {/* Header — simple, white, centered like original */}
      <div className="py-10 md:py-14 px-5 md:px-10 text-center">
        <h1 className="text-[36px] md:text-[48px] font-bold text-gray-900"
          style={{ fontFamily: "'Playfair Display', serif" }}>
          About us
        </h1>
      </div>

      {/* Main Content */}
      <div className="max-w-[850px] mx-auto px-5 md:px-10 pb-14">
        <div className="space-y-5 text-gray-700 leading-relaxed text-[15px] md:text-base">
          <p>
            Mega Chicken Restaurants Limited is a customer focused food services company established in 2008, we have since attained a front-line position in the highly competitive restaurant's service industry.
          </p>
          <p>
            At Mega Chicken, we cater to a diverse clientele, ensuring that people from all nationalities and tribes feel at home. As a 5-star restaurant that produces first-class cuisines by international and local best Chefs, we provide an authentic dining experience that embraces various tastes and preferences.
          </p>
          <p>
            Our restaurant is known for its tastefully furnished and relaxed restaurants environment, where sumptuous foods are served by well-mannered and decent staffs that are always keen to attend to the needs of our prestigious guest at all time.
          </p>
        </div>

        {/* Mission */}
        <div className="mt-10 md:mt-14">
          <h2 className="text-[28px] md:text-[34px] font-bold mb-4"
            style={{ fontFamily: "'Playfair Display', serif", color: '#333' }}>
            Our Mission
          </h2>
          <p className="text-gray-700 leading-relaxed text-[15px] md:text-base">
            To experience the excitement of offering unparalleled quality in service delivery and products development to customers under the best hygienic condition.
          </p>
        </div>

        {/* Why Choose Us */}
        <div className="mt-10 md:mt-14">
          <h2 className="text-[28px] md:text-[34px] font-bold mb-4"
            style={{ fontFamily: "'Playfair Display', serif", color: '#333' }}>
            Why Choose Us
          </h2>
          <p className="text-gray-700 leading-relaxed text-[15px] md:text-base">
            We provide a diverse range of cuisines spanning African, Continental, Chinese, Fast Food, Bakery, Pizzeria, and Breakfast options. Our guest-centric approach ensures every customer receives a royal dining experience with the highest standards of food quality and hygiene.
          </p>
        </div>

        {/* Core Values */}
        <div className="mt-10 md:mt-14">
          <h2 className="text-[28px] md:text-[34px] font-bold mb-6"
            style={{ fontFamily: "'Playfair Display', serif", color: '#333' }}>
            Core Values
          </h2>
          <ul className="space-y-3">
            {['Hygiene', 'Food Quality Assurance', 'Irresistible Taste', 'First Class Service', 'Quality Staffs'].map((val) => (
              <li key={val} className="flex items-center gap-3 text-gray-800 text-[15px] md:text-base">
                <span className="w-2 h-2 rounded-full shrink-0 bg-gray-400" />
                {val}
              </li>
            ))}
          </ul>
        </div>

        {/* Catering Services */}
        <div className="mt-10 md:mt-14">
          <h2 className="text-[28px] md:text-[34px] font-bold mb-2"
            style={{ fontFamily: "'Playfair Display', serif", color: '#333' }}>
            Outdoor Catering Services
          </h2>
          <p className="text-gray-600 text-[15px] mb-6">We also provide Outdoor Catering Services for:</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Parties', image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=400&q=80' },
              { label: 'Annual General Meetings', image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&q=80' },
              { label: 'Corporate Staff Canteen', image: 'https://images.unsplash.com/photo-1567521464027-f127ff144326?w=400&q=80' },
              { label: 'Private Homes', image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&q=80' },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className="aspect-square rounded-xl overflow-hidden mb-2">
                  <img src={s.image} alt={s.label} className="w-full h-full object-cover" />
                </div>
                <p className="text-sm font-semibold text-gray-800">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
