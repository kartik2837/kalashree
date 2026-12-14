import React from 'react';
import { Link } from 'react-router-dom';
import bannerImg from '../assets/images/banner.jpeg';

const CustomerReviews: React.FC = () => {
  return (
    <section className="w-full py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="relative w-full rounded-3xl overflow-hidden shadow-md bg-stone-900">
          {/* Full-Width Uncropped Banner Image */}
          <img
            src={bannerImg}
            alt="Kalashree Homz Banner"
            className="w-full h-auto block object-contain"
          />

          {/* Subtle Gradient Overlay with Minimal Text */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/30 to-transparent flex items-center">
            <div className="px-6 sm:px-12 max-w-xl space-y-2 sm:space-y-3">
              <span className="inline-block bg-orange-500 text-white text-[10px] sm:text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full">
                Kalashree Homz
              </span>
              <h2 className="text-xl sm:text-3xl md:text-4xl font-extrabold text-white leading-tight">
                Luxury Home Linens &amp; Towels
              </h2>
              <p className="text-xs sm:text-sm md:text-base text-stone-200 font-medium hidden sm:block">
                Comfort, style, and quality crafted for every room.
              </p>
              <div className="pt-1 sm:pt-2">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white text-xs sm:text-sm font-bold px-5 py-2 sm:px-6 sm:py-2.5 rounded-xl shadow transition"
                >
                  Shop Now
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CustomerReviews;
