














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

  useEffect(() => {
    fetchProducts();
  }, []);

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
    } catch (error) {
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
    if (product.media && product.media.length > 0) {
      const first = product.media[0];
      if (first.type === 'video') {
        return first.thumbnail || first.url;
      }
      return first.url;
    }
    if (product.images && product.images.length > 0) {
      const img = product.images[0];
      if (img.startsWith('http')) return img;
      if (img.startsWith('/uploads/')) return `${BASE_URL}${img}`;
      if (img.startsWith('uploads/')) return `${BASE_URL}/${img}`;
      return `${BASE_URL}/uploads/${img}`;
    }
    return 'https://via.placeholder.com/400x400/FFF7ED/EA580C?text=Kalashree+Homz';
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
      <section className="min-h-screen bg-gradient-to-b from-[#FFFBF5] via-[#FFF7ED]/70 to-[#FFFBF5] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="h-8 w-52 bg-orange-200/50 rounded-full mx-auto mb-3 animate-pulse" />
          <div className="h-4 w-72 bg-stone-200/60 rounded-full mx-auto mb-8 animate-pulse" />
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
              <div
                key={n}
                className="bg-white/80 rounded-2xl p-3 space-y-3 animate-pulse shadow-xs"
              >
                <div className="h-48 bg-orange-100/60 rounded-xl" />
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
    <section className="min-h-screen bg-gradient-to-b from-[#FFFBF5] via-[#FFF7ED]/70 to-[#FFFBF5] py-8 sm:py-12 px-3 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Section */}
        <div className="text-center mb-8">
          <span className="inline-flex items-center gap-1.5 bg-orange-100/80 text-orange-700 px-3.5 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase mb-2.5">
            Kalashree Homz Catalog
          </span>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 tracking-tight">
            Our{' '}
            <span className="bg-gradient-to-r from-orange-600 to-rose-600 bg-clip-text text-transparent">
              Curated Products
            </span>
          </h1>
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
                className="w-full pl-10 pr-9 py-2 bg-[#FFFBF5] border border-orange-200/70 rounded-full text-xs sm:text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-400/50 focus:border-orange-400 transition-all"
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

            {/* Right: Item Count & Sort Dropdown */}
            <div className="flex items-center justify-between sm:justify-end gap-3">
              <span className="text-xs font-semibold text-stone-500">
                Showing <strong className="text-stone-800">{filteredProducts.length}</strong> items
              </span>

              <div className="relative">
                <FiSliders className="absolute left-3 top-1/2 -translate-y-1/2 text-orange-500 w-3.5 h-3.5 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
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

          {/* Horizontal Category Filter Pills */}
          {categories.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
              <button
                type="button"
                onClick={() => setSelectedCategory('')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 ${
                  selectedCategory === ''
                    ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-xs'
                    : 'bg-stone-100/80 text-stone-600 hover:bg-orange-50 hover:text-orange-600'
                }`}
              >
                All ({products.length})
              </button>

              {categories.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 ${
                    selectedCategory === cat
                      ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-xs'
                      : 'bg-stone-100/80 text-stone-600 hover:bg-orange-50 hover:text-orange-600'
                  }`}
                >
                  {cat}
                </button>
              ))}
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
          /* Responsive Product Grid */
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-5">
            {filteredProducts.map((product) => {
              const sellingPrice = getSellingPrice(product);
              const mrp = getMrp(product);
              // const discount = getDiscount(product);
              const imageUrl = getFirstMediaUrl(product);
              const isWishlisted = !!wishlistIds[product._id];
              const productLink = `/product/${product.slug || product._id}`;
              const categoryName =
                typeof product.category === 'object' ? product.category?.name : product.category;

              return (
                <div
                  key={product._id}
                  className="group bg-white rounded-2xl overflow-hidden shadow-[0_6px_22px_-6px_rgba(28,25,23,0.08)] hover:shadow-[0_18px_36px_-10px_rgba(234,88,12,0.18)] transition-all duration-300 hover:-translate-y-1 flex flex-col h-full"
                >
                  {/* Image Container */}
                  <div className="relative h-44 sm:h-52 bg-gradient-to-b from-[#FFF9F2] to-[#FDF6EC] overflow-hidden">
                    <Link to={productLink} className="block w-full h-full p-3 flex items-center justify-center">
                      <img
                        src={imageUrl}
                        alt={product.name}
                        className="w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-108"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            'https://via.placeholder.com/400x400/FFF7ED/EA580C?text=Kalashree+Homz';
                        }}
                      />
                    </Link>

                    {/* Top Left Discount / Low Stock Badges */}
                    <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 pointer-events-none">
                      {/* {discount > 0 && (
                        <span className="bg-gradient-to-r from-rose-500 to-orange-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-xs">
                          {discount}% OFF
                        </span>
                      )} */}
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
                      className={`absolute top-2.5 right-2.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-all duration-200 shadow-2xs ${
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
                          className={`flex-1 py-1.5 px-2 rounded-xl flex items-center justify-center gap-1 text-[11px] sm:text-xs font-bold transition-all duration-200 ${
                            product.stock > 0
                              ? 'bg-stone-900 hover:bg-stone-800 text-white shadow-2xs active:scale-95'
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
                          className={`flex-1 py-1.5 px-2 rounded-xl flex items-center justify-center gap-1 text-[11px] sm:text-xs font-bold transition-all duration-200 ${
                            product.stock > 0
                              ? 'bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white shadow-xs active:scale-95'
                              : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                          }`}
                        >
                          <span>Buy</span>
                          <svg className="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </section>
  );
};

export default OurProducts;