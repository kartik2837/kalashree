import React from 'react';
import bannerImg from '../assets/images/banner.jpeg';

const CIRCLES = [
  { id: 1, alt: 'Kalashree Homz Bed Linen Collection' },
  { id: 2, alt: 'Kalashree Homz Bath Towel Collection' },
  { id: 3, alt: 'Kalashree Homz Home Decor Collection' },
];

const Bannerss: React.FC = () => {
  return (
    <section className="w-full py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-stone-900 uppercase tracking-wide">
            Explore Our Kalashree Homz
          </h2>
          <p className="text-sm sm:text-lg text-stone-600 mt-2">
            Discover the best of Kalashree Homz
          </p>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-6 sm:gap-10">
          {CIRCLES.map((item) => (
            <div
              key={item.id}
              className="relative w-[220px] sm:w-[250px] lg:w-[290px] aspect-square rounded-full border-[5px] border-amber-400 shadow-lg overflow-hidden flex items-center justify-center flex-shrink-0 bg-stone-900"
            >
              <img
                src={bannerImg}
                alt={item.alt}
                width={320}
                height={320}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover block"
              />
              <div className="absolute inset-x-0 bg-black/65 py-2 px-3 text-center">
                <span className="text-amber-400 text-xs sm:text-sm font-bold tracking-widest uppercase block truncate">
                  KALASHREE HOMZ
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Bannerss;
