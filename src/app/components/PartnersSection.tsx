import { ImageWithFallback } from './figma/ImageWithFallback';

export function PartnersSection() {
  const partners = [
    'PayPal', 'Visa', 'Mastercard', 'Skrill', 'Neteller', 
    'Bitcoin', 'Ethereum', 'Paysafe', 'Papara', 'CMT'
  ];

  return (
    <section className="bg-gray-50 py-6 sm:py-8 border-y border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 md:gap-6 lg:gap-8">
          {partners.map((partner, index) => (
            <div 
              key={index}
              className="bg-white px-3 sm:px-4 md:px-6 py-2 sm:py-3 rounded-lg shadow-sm hover:shadow-md transition-shadow"
            >
              <span className="text-gray-700 font-medium text-xs sm:text-sm">{partner}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}