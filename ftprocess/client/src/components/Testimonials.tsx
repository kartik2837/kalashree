import React, { useState, useEffect, useRef } from 'react';

interface Testimonial {
  id: number;
  name: string;
  role: string;
  text: string;
  rating: number;
  image?: string;
}

// ✅ 5 डमी समीक्षाएँ – Klashree Homz के लिए
const testimonialsData: Testimonial[] = [
  {
    id: 1,
    name: 'Priya Sharma',
    role: 'Home Decor Enthusiast',
    text: 'Kalashree Homz bedsheets are simply outstanding! The fabric is so soft and the colors stay vibrant even after many washes. Highly recommend!',
    rating: 5,
  },
  {
    id: 2,
    name: 'Rahul Verma',
    role: 'Hotel Owner',
    text: 'We switched to Klashree Homz towels for our hotel. The quality is superb – they are absorbent, durable, and look premium. Guests love them!',
    rating: 5,
  },
  {
    id: 3,
    name: 'Ananya Patel',
    role: 'Interior Designer',
    text: 'I always recommend Kalashree Homz to my clients. Their collection is modern, trendy, and the craftsmanship is excellent. A must-buy for every home.',
    rating: 4,
  },
  {
    id: 4,
    name: 'Vikram Singh',
    role: 'Frequent Buyer',
    text: 'I have been a loyal customer of Klashree Homz for years. Their customer service is quick and friendly, and the products never disappoint. Truly the best!',
    rating: 5,
  },
  {
    id: 5,
    name: 'Neha Gupta',
    role: 'Yoga Instructor',
    text: 'The towels from Kalashree Homz are perfect for my yoga studio. They are soft, absorbent, and maintain their quality even after daily use. Highly recommended!',
    rating: 4,
  },
];

const Testimonials: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [visibleCount, setVisibleCount] = useState(3); // default desktop
  const timerRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const totalSlides = testimonialsData.length;

  // Responsive visible count
  useEffect(() => {
    const updateVisibleCount = () => {
      const width = window.innerWidth;
      if (width < 640) setVisibleCount(1);
      else if (width < 1024) setVisibleCount(2);
      else setVisibleCount(3);
    };
    updateVisibleCount();
    window.addEventListener('resize', updateVisibleCount);
    return () => window.removeEventListener('resize', updateVisibleCount);
  }, []);

  // Auto‑slide every 4 seconds
  useEffect(() => {
    if (isPaused) return;
    timerRef.current = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % totalSlides);
    }, 4000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, totalSlides]);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-0.5 mb-2">
        {[...Array(5)].map((_, i) => (
          <span key={i} className={`text-xl ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`}>
            ★
          </span>
        ))}
      </div>
    );
  };

  // Calculate translateX value: we want to slide by one card at a time
  // Each card width = 100% / visibleCount
  const cardWidth = 100 / visibleCount;
  const translateX = -currentIndex * cardWidth;

  return (
    <section className="py-16 px-4 bg-gradient-to-b from-orange-50/50 to-white">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800">
            What Our <span className="text-orange-500">Customers Say</span>
          </h2>
          <p className="text-gray-500 mt-2 text-sm md:text-base">
            Real stories from real people who trust <strong>Kalashree Homz</strong>
          </p>
        </div>

        {/* Carousel Wrapper */}
        <div
          className="relative overflow-hidden rounded-2xl"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div
            ref={containerRef}
            className="flex transition-transform duration-500 ease-out"
            style={{ transform: `translateX(${translateX}%)` }}
          >
            {testimonialsData.map((testimonial) => (
              <div
                key={testimonial.id}
                className="flex-shrink-0 px-3"
                style={{ width: `${cardWidth}%` }}
              >
                {/* ✅ Card Design */}
                <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow p-6 h-full flex flex-col items-center text-center border border-gray-100">
                  {testimonial.image && (
                    <img
                      src={testimonial.image}
                      alt={testimonial.name}
                      className="w-20 h-20 rounded-full object-cover border-2 border-orange-300 mb-3"
                    />
                  )}
                  {renderStars(testimonial.rating)}
                  <p className="text-gray-700 text-sm md:text-base italic flex-1 mb-3">
                    “{testimonial.text}”
                  </p>
                  <div>
                    <p className="font-bold text-gray-800 text-base">{testimonial.name}</p>
                    <p className="text-sm text-gray-500">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Dots */}
          <div className="flex justify-center gap-2 mt-6">
            {Array.from({ length: totalSlides - visibleCount + 1 }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => goToSlide(idx)}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  idx === currentIndex
                    ? 'bg-orange-500 w-6'
                    : 'bg-gray-300 hover:bg-gray-400'
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
