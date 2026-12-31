import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminApi } from '../api/adminApi';
import { FiSearch, FiShoppingCart, FiHeart, FiSliders, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { BASE_URL } from '../api/apiClient';
import { useCart } from '../context/CartContext';

interface Product {
  _id: string;
  name: string;
  slug?: string;
  price?: number;
  sellingPrice?: number;
  mrp?: number;
  description: string;
  category: string | { _id: string; name: string };
  subcategory?: string;
  stock: number;
  images: string[];
  media?: {
    type: 'image' | 'video';
    url: string;
    publicId?: string;
    thumbnail?: string;
  }[];
  isActive: boolean;
}

const FALLBACK_IMAGE =
  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='192'%3E%3Crect width='100%25' height='100%25' fill='%23FFF7ED'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23EA580C' font-family='sans-serif' font-size='14' font-weight='bold'%3EKalashree Homz%3C/text%3E%3C/svg%3E";

const INITIAL_VISIBLE_COUNT = 10;

const optimizeCardImage = (url: string): string => {
  const clean = (url || '').trim();
  if (!clean) return FALLBACK_IMAGE;
  if (clean.includes('res.cloudinary.com') && clean.includes('/upload/')) {
    return encodeURI(clean.replace('/upload/', '/upload/w_360,h_280,c_pad,q_auto,f_auto/'));
  }
  return encodeURI(clean);
};

const OurProducts: React.FC = () => {
  const navigate = useNavigate();
  const cartContext = useCart?.();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-low' | 'price-high' | 'discount'>('featured');
  const [categories, setCategories] = useState<string[]>([]);
  const [wishlistIds, setWishlistIds] = useState<Record<string, boolean>>({});
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_VISIBLE_COUNT);

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    setVisibleCount(INITIAL_VISIBLE_COUNT);
  }, [selectedCategory, searchQuery, sortBy]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = (await adminApi.getProducts()) as Product[];
      const productArray = Array.isArray(data) ? data : [];
      const activeProducts = productArray.filter((p) => p.isActive);
      setProducts(activeProducts);

      const catSet = new Set<string>();
      activeProducts.forEach((p) => {
        const catName = typeof p.category === 'object' ? p.category?.name : p.category;
        if (catName) catSet.add(catName);
      });
      setCategories(Array.from(catSet));
    } catch {
      toast.error('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const getSellingPrice = (product: Product): number => {
    return product.sellingPrice ?? product.price ?? 0;
  };

  const getMrp = (product: Product): number => {
    return product.mrp ?? product.price ?? 0;
  };

  const getDiscount = (product: Product): number => {
    const selling = getSellingPrice(product);
    const mrp = getMrp(product);
    return mrp > selling ? Math.round(((mrp - selling) / mrp) * 100) : 0;
  };

  const getFirstMediaUrl = (product: Product): string => {
    const base = (BASE_URL || '').replace(/\/$/, '');
    if (product.media && product.media.length > 0) {
      const first = product.media[0];
      const raw = first.type === 'video' ? first.thumbnail || first.url : first.url;
      if (raw) {
        if (raw.startsWith('http')) return optimizeCardImage(raw);
        if (raw.startsWith('/uploads/')) return optimizeCardImage(`${base}${raw}`);
        if (raw.startsWith('uploads/')) return optimizeCardImage(`${base}/${raw}`);
        return optimizeCardImage(`${base}/uploads/${raw.replace(/^\/+/, '')}`);
      }
    }
    if (product.images && product.images.length > 0) {
      const img = product.images[0];
      if (img.startsWith('http')) return optimizeCardImage(img);
      if (img.startsWith('/uploads/')) return optimizeCardImage(`${base}${img}`);
      if (img.startsWith('uploads/')) return optimizeCardImage(`${base}/${img}`);
      return optimizeCardImage(`${base}/uploads/${img.replace(/^\/+/, '')}`);
    }
    return FALLBACK_IMAGE;
  };

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (selectedCategory) {
      result = result.filter((p) => {
        const catName = typeof p.category === 'object' ? p.category?.name : p.category;
        return catName === selectedCategory;
      });
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description && p.description.toLowerCase().includes(q))
      );
    }

    if (sortBy === 'price-low') {
      result.sort((a, b) => getSellingPrice(a) - getSellingPrice(b));
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => getSellingPrice(b) - getSellingPrice(a));
    } else if (sortBy === 'discount') {
      result.sort((a, b) => getDiscount(b) - getDiscount(a));
    }

    return result;
  }, [products, selectedCategory, searchQuery, sortBy]);

  const displayedProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount]
  );

  const handleAddToCart = (product: Product) => {
    if (product.stock <= 0) return;
    if (cartContext && typeof (cartContext as any).addToCart === 'function') {
      (cartContext as any).addToCart(product, 1);
    }
    toast.success(`${product.name} added to cart!`);
  };

  const handleBuyNow = (product: Product) => {
    if (product.stock <= 0) return;
    if (cartContext && typeof (cartContext as any).addToCart === 'function') {
      (cartContext as any).addToCart(product, 1);
    }
    navigate('/cart');
  };

  const toggleWishlist = (product: Product) => {
    const isSaved = !wishlistIds[product._id];
    setWishlistIds((prev) => ({ ...prev, [product._id]: isSaved }));
    toast.success(isSaved ? `Saved to wishlist` : `Removed from wishlist`);
  };

  if (loading) {
    return (
      <section className="bg-gradient-to-b from-[#FFFBF5] via-[#FFF7ED]/70 to-[#FFFBF5] py-10 px-4 sm:px-6 lg:px-8 overflow-x-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="h-8 w-52 bg-orange-200/50 rounded-full mx-auto mb-3" />
          <div className="h-4 w-72 bg-stone-200/60 rounded-full mx-auto mb-8" />
          <div className="flex overflow-x-auto gap-3.5 pb-3 custom-scrollbar sm:grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 sm:overflow-visible">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
              <div
                key={n}
                className="w-[175px] flex-shrink-0 sm:w-auto bg-white/80 rounded-2xl p-3 space-y-3 shadow-xs h-[330px]"
              >
                <div className="h-44 sm:h-52 bg-orange-100/60 rounded-xl" />
                <div className="h-4 w-3/4 bg-stone-200/70 rounded" />
                <div className="h-3 w-1/2 bg-stone-100 rounded" />
                <div className="h-8 w-full bg-orange-200/50 rounded-xl mt-2" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-gradient-to-b from-[#FFFBF5] via-[#FFF7ED]/70 to-[#FFFBF5] py-8 sm:py-12 px-3 sm:px-6 lg:px-8 overflow-x-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-8">
          <span className="inline-flex items-center gap-1.5 bg-orange-100/80 text-orange-700 px-3.5 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase mb-2.5">
            Kalashree Homz Catalog
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 tracking-tight">
            Our{' '}
            <span className="bg-gradient-to-r from-orange-600 to-rose-600 bg-clip-text text-transparent">
              Curated Products
            </span>
          </h2>
          <p className="text-stone-500 text-xs sm:text-sm max-w-xl mx-auto mt-1.5">
            Explore handcrafted home decor, festive accents, and timeless lifestyle pieces.
          </p>
        </div>

        {/* Interactive Category Pills + Search & Sort Bar */}
        <div className="bg-white/85 backdrop-blur-md rounded-2xl shadow-[0_6px_25px_-6px_rgba(28,25,23,0.07)] p-3.5 sm:p-4 mb-7 space-y-3.5">
          {/* Top Filter Row: Search + Sort */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 w-4 h-4" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products in this collection..."
                className="w-full pl-10 pr-9 py-2 bg-[#FFFBF5] border border-orange-200/70 rounded-full text-xs sm:text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-400/50 focus:border-orange-400 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                >
                  <FiX className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Right: Sort Dropdown */}
            <div className="flex items-center justify-end gap-3">
              <div className="relative">
                <FiSliders className="absolute left-3 top-1/2 -translate-y-1/2 text-orange-500 w-3.5 h-3.5 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  aria-label="Sort products"
                  className="pl-8 pr-7 py-2 bg-[#FFFBF5] border border-orange-200/70 rounded-full text-xs font-semibold text-stone-700 focus:outline-none focus:ring-2 focus:ring-orange-400/50 cursor-pointer"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="discount">Highest Discount</option>
                </select>
              </div>
            </div>
          </div>

          {/* Horizontal Category Filter Pills with Visible Mobile Scrollbar */}
          {categories.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar pb-2 pt-0.5">
              <button
                type="button"
                onClick={() => setSelectedCategory('')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap flex-shrink-0 transition-colors duration-200 ${
                  selectedCategory === ''
                    ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-xs'
                    : 'bg-stone-100/80 text-stone-600 hover:bg-orange-50 hover:text-orange-600'
                }`}
              >
                All
              </button>

              {categories.map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    type="button"
                    key={cat}
                    onClick={() => setSelectedCategory(isSelected ? '' : cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap flex-shrink-0 transition-colors duration-200 ${
                      isSelected
                        ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-xs'
                        : 'bg-stone-100/80 text-stone-600 hover:bg-orange-50 hover:text-orange-600'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Empty State */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-white/80 rounded-3xl shadow-xs max-w-md mx-auto px-6">
            <div className="w-14 h-14 rounded-full bg-orange-100 text-orange-500 flex items-center justify-center mx-auto mb-3">
              <FiSearch className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-extrabold text-stone-800">No matching products</h3>
            <p className="text-xs text-stone-500 mt-1">
              Try switching categories or clearing your search filter.
            </p>
            {(selectedCategory || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('');
                  setSearchQuery('');
                }}
                className="mt-4 px-5 py-2 rounded-full bg-gradient-to-r from-orange-500 to-rose-500 text-white text-xs font-bold shadow-sm hover:shadow"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile: Horizontal Scroll | Desktop: Grid */}
            <div className="flex overflow-x-auto snap-x snap-mandatory gap-3.5 pb-3 custom-scrollbar sm:grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 sm:gap-5 sm:overflow-visible sm:pb-0">
              {displayedProducts.map((product) => {
                const sellingPrice = getSellingPrice(product);
                const mrp = getMrp(product);
                const imageUrl = getFirstMediaUrl(product);
                const isWishlisted = !!wishlistIds[product._id];
                const productLink = `/product/${product.slug || product._id}`;
                const categoryName =
                  typeof product.category === 'object' ? product.category?.name : product.category;

                return (
                  <div
                    key={product._id}
                    className="w-[175px] flex-shrink-0 snap-start sm:w-auto group bg-white rounded-2xl overflow-hidden shadow-[0_6px_22px_-6px_rgba(28,25,23,0.08)] hover:shadow-[0_18px_36px_-10px_rgba(234,88,12,0.18)] transition-shadow duration-300 flex flex-col h-full"
                  >
                    {/* Image Container */}
                    <div className="relative h-44 sm:h-52 bg-gradient-to-b from-[#FFF9F2] to-[#FDF6EC] overflow-hidden">
                      <Link
                        to={productLink}
                        className="block w-full h-full p-3 flex items-center justify-center"
                      >
                        <img
                          src={imageUrl}
                          alt={product.name}
                          width={240}
                          height={192}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-contain transition-transform duration-300 ease-out group-hover:scale-105"
                          onError={(e) => {
                            const img = e.currentTarget as HTMLImageElement;
                            img.onerror = null;
                            img.src = FALLBACK_IMAGE;
                          }}
                        />
                      </Link>

                      {/* Top Left Low Stock Badges */}
                      <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 pointer-events-none">
                        {product.stock > 0 && product.stock < 10 && (
                          <span className="bg-amber-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
                            Only {product.stock} left
                          </span>
                        )}
                      </div>

                      {/* Top Right Wishlist Heart */}
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product)}
                        aria-label="Toggle wishlist"
                        className={`absolute top-2.5 right-2.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-colors duration-200 shadow-2xs ${
                          isWishlisted
                            ? 'bg-rose-500 text-white'
                            : 'bg-white/85 text-stone-500 hover:text-rose-500 hover:bg-white'
                        }`}
                      >
                        <FiHeart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
                      </button>

                      {/* Out of Stock Overlay */}
                      {product.stock <= 0 && (
                        <div className="absolute inset-0 bg-stone-950/60 backdrop-blur-[2px] flex items-center justify-center">
                          <span className="bg-rose-600 text-white text-[11px] px-3 py-1 rounded-full font-extrabold uppercase tracking-wider shadow">
                            Out of Stock
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Product Info & Actions */}
                    <div className="p-3 sm:p-3.5 flex flex-col flex-1 justify-between">
                      <div>
                        {categoryName && (
                          <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-orange-600/80 mb-0.5 truncate max-w-full">
                            {categoryName}
                          </span>
                        )}

                        <Link to={productLink}>
                          <h3 className="text-xs sm:text-sm font-bold text-stone-900 group-hover:text-orange-600 transition-colors line-clamp-2 leading-snug">
                            {product.name}
                          </h3>
                        </Link>
                      </div>

                      <div className="mt-2.5 pt-2 border-t border-stone-100">
                        {/* Price Row */}
                        <div className="flex items-baseline gap-1.5 flex-wrap mb-2.5">
                          <span className="text-sm sm:text-base font-extrabold text-stone-900">
                            ₹{sellingPrice.toLocaleString('en-IN')}
                          </span>
                          {mrp > sellingPrice && (
                            <span className="text-[11px] text-stone-400 line-through">
                              ₹{mrp.toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>

                        {/* Cart & Buy Buttons */}
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleAddToCart(product)}
                            disabled={product.stock <= 0}
                            className={`flex-1 py-1.5 px-2 rounded-xl flex items-center justify-center gap-1 text-[11px] sm:text-xs font-bold transition-colors duration-200 ${
                              product.stock > 0
                                ? 'bg-stone-900 hover:bg-stone-800 text-white shadow-2xs'
                                : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                            }`}
                          >
                            <FiShoppingCart className="w-3.5 h-3.5 flex-shrink-0" />
                            <span>Cart</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleBuyNow(product)}
                            disabled={product.stock <= 0}
                            className={`flex-1 py-1.5 px-2 rounded-xl flex items-center justify-center gap-1 text-[11px] sm:text-xs font-bold transition-colors duration-200 ${
                              product.stock > 0
                                ? 'bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white shadow-xs'
                                : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                            }`}
                          >
                            <span>Buy</span>
                            <svg
                              className="w-3 h-3 flex-shrink-0"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2.2}
                                d="M9 5l7 7-7 7"
                              />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Mobile End-of-Scroll View More Card */}
              {visibleCount < filteredProducts.length && (
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 10)}
                  className="sm:hidden w-[140px] flex-shrink-0 snap-start rounded-2xl border-2 border-dashed border-orange-300 bg-orange-50/70 hover:bg-orange-100/70 flex flex-col items-center justify-center gap-2 p-4 text-orange-600 font-bold text-xs transition-colors"
                >
                  <span className="w-10 h-10 rounded-full bg-white shadow-xs flex items-center justify-center text-lg">
                    +
                  </span>
                  <span>View More</span>
                </button>
              )}
            </div>

            {/* View More Button */}
            {visibleCount < filteredProducts.length && (
              <div className="text-center mt-6 sm:mt-8">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 10)}
                  className="px-6 py-2.5 rounded-full bg-white border border-orange-200 text-orange-600 hover:bg-orange-50 text-xs sm:text-sm font-bold shadow-xs transition-colors"
                >
                  View More
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <style>{`
        .custom-scrollbar {
          -webkit-overflow-scrolling: touch;
          scrollbar-width: thin;
          scrollbar-color: #fb923c #ffedd5;
        }
        .custom-scrollbar::-webkit-scrollbar {
          height: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #ffedd5;
          border-radius: 9999px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(to right, #f97316, #f43f5e);
          border-radius: 9999px;
        }
      `}</style>
    </section>
  );
};

export default OurProducts;
