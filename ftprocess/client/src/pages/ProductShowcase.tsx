import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import apiClient, { BASE_URL } from "../api/apiClient";
import { useCart } from "../context/CartContext";

interface Product {
  _id: string;
  name: string;
  slug: string;
  price?: number;
  sellingPrice?: number;
  mrp?: number;
  images: string[];
  media?: {
    type: "image" | "video";
    url: string;
    publicId?: string;
    thumbnail?: string;
  }[];
  category: {
    _id: string;
    name: string;
    slug: string;
  };
  stock: number;
  description: string;
  rating?: number;
  numReviews?: number;
  isActive: boolean;
  isFeatured?: boolean;
  createdAt: string;
}

const SHOWCASE_CACHE_KEY = "kh_showcase_products_v1";
const FALLBACK_IMAGE =
  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='256'%3E%3Crect width='100%25' height='100%25' fill='%23FFF7ED'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23EA580C' font-family='sans-serif' font-size='16' font-weight='bold'%3EKalashree Homz%3C/text%3E%3C/svg%3E";

const optimizeCardImage = (url: string): string => {
  const clean = (url || "").trim();
  if (!clean) return FALLBACK_IMAGE;
  if (clean.includes("res.cloudinary.com") && clean.includes("/upload/")) {
    return encodeURI(clean.replace("/upload/", "/upload/w_360,h_280,c_pad,q_auto,f_auto/"));
  }
  return encodeURI(clean);
};

const getImageUrl = (imagePath: string): string => {
  const clean = (imagePath || "").trim();
  if (!clean) return FALLBACK_IMAGE;
  if (clean.startsWith("http://") || clean.startsWith("https://") || clean.startsWith("data:")) {
    return optimizeCardImage(clean);
  }
  const base = (BASE_URL || "").replace(/\/$/, "");
  if (clean.startsWith("/uploads/")) return optimizeCardImage(`${base}${clean}`);
  if (clean.startsWith("uploads/")) return optimizeCardImage(`${base}/${clean}`);
  return optimizeCardImage(`${base}/uploads/${clean.replace(/^\/+/, "")}`);
};

const getProductImage = (product: Product): string => {
  if (product.media && product.media.length > 0) {
    const item = product.media[0];
    const rawUrl = item.type === "video" ? item.thumbnail || item.url : item.url;
    if (rawUrl) {
      return rawUrl.startsWith("http") || rawUrl.startsWith("data:")
        ? optimizeCardImage(rawUrl)
        : getImageUrl(rawUrl);
    }
  }
  if (product.images && product.images.length > 0) {
    return getImageUrl(product.images[0]);
  }
  return FALLBACK_IMAGE;
};

const readInitialProducts = (): Product[] => {
  try {
    const raw = localStorage.getItem(SHOWCASE_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.slice(0, 18);
    }
  } catch {
    // Ignore storage parse error
  }
  return [];
};

const renderStars = (rating: number): React.ReactElement => (
  <div className="flex items-center gap-1">
    <div className="flex items-center text-amber-400">
      {[...Array(5)].map((_, i) => (
        <svg
          key={i}
          className={`w-3.5 h-3.5 ${
            i < Math.round(rating) ? "text-amber-400" : "text-stone-200"
          }`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
    <span className="text-[11px] font-semibold text-stone-500">{rating}</span>
  </div>
);

interface ShowcaseCardProps {
  product: Product;
  isWishlisted: boolean;
  priority?: boolean;
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (e: React.MouseEvent, product: Product) => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
}

const ShowcaseCard: React.FC<ShowcaseCardProps> = ({
  product,
  isWishlisted,
  priority = false,
  onSelectProduct,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
}) => {
  const imageToShow = getProductImage(product);
  const sellingPrice = product.sellingPrice ?? product.price ?? 0;
  const mrp = product.mrp ?? null;
  const hasReviews = (product.numReviews || 0) > 0 && (product.rating || 0) > 0;

  return (
    <div
      onClick={() => onSelectProduct(product)}
      className="group relative bg-white rounded-2xl overflow-hidden shadow-[0_6px_24px_-6px_rgba(28,25,23,0.08)] hover:shadow-[0_20px_40px_-12px_rgba(234,88,12,0.18)] transition-shadow duration-300 cursor-pointer flex-shrink-0 w-[275px] sm:w-[310px] h-[392px] flex flex-col"
    >
      <div className="relative h-60 sm:h-64 w-full overflow-hidden bg-gradient-to-b from-[#FFF9F2] to-[#FDF6EC] p-4 flex items-center justify-center flex-shrink-0">
        <img
          src={imageToShow}
          alt={product.name}
          width={280}
          height={224}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "low"}
          className="w-full h-full object-contain transition-transform duration-300 ease-out group-hover:scale-105"
          onError={(e) => {
            const img = e.currentTarget as HTMLImageElement;
            img.onerror = null;
            img.src = FALLBACK_IMAGE;
          }}
        />

        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {product.stock > 0 && product.stock < 10 && (
            <span className="bg-amber-500/95 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-xs">
              Only {product.stock} left
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => onToggleWishlist(e, product)}
          aria-label="Save to wishlist"
          className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-colors duration-200 shadow-xs ${
            isWishlisted
              ? "bg-rose-500 text-white"
              : "bg-white/85 text-stone-500 hover:text-rose-500 hover:bg-white"
          }`}
        >
          <svg
            className="w-4 h-4"
            fill={isWishlisted ? "currentColor" : "none"}
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
        </button>

        <span className="absolute bottom-2.5 left-3 bg-white/90 backdrop-blur-sm text-stone-700 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-2xs">
          {typeof product.category === "object" ? product.category.name : "Decor"}
        </span>

        {product.stock === 0 && (
          <div className="absolute inset-0 bg-stone-950/60 backdrop-blur-[2px] flex items-center justify-center z-20">
            <span className="bg-rose-600 text-white px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider shadow-lg">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between bg-white">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            {hasReviews ? renderStars(product.rating!) : <span />}
            {product.stock >= 10 && (
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                In Stock
              </span>
            )}
          </div>

          <h3 className="text-[15px] font-bold text-stone-900 group-hover:text-orange-600 transition-colors line-clamp-1">
            {product.name}
          </h3>

          <p className="text-stone-500 text-xs mt-1 line-clamp-2 leading-relaxed">
            {product.description || "Handcrafted artisanal decor piece for your home."}
          </p>
        </div>

        <div className="mt-3 pt-2.5 border-t border-stone-100">
          <div className="flex items-baseline gap-2 mb-2.5">
            <span className="text-xl font-extrabold text-stone-900">
              ₹{sellingPrice.toLocaleString("en-IN")}
            </span>
            {mrp && mrp > sellingPrice && (
              <>
                <span className="text-xs text-stone-400 line-through">
                  ₹{mrp.toLocaleString("en-IN")}
                </span>
                <span className="text-[11px] font-bold text-emerald-600 ml-auto">
                  Save ₹{(mrp - sellingPrice).toLocaleString("en-IN")}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onAddToCart(product);
              }}
              disabled={product.stock === 0}
              className={`flex-1 py-2 px-3 rounded-xl transition-colors duration-200 flex items-center justify-center gap-1.5 text-xs font-bold ${
                product.stock > 0
                  ? "bg-stone-900 hover:bg-stone-800 text-white shadow-xs"
                  : "bg-stone-200 text-stone-400 cursor-not-allowed"
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                />
              </svg>
              <span>Add to Cart</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onBuyNow(product);
              }}
              disabled={product.stock === 0}
              className={`flex-1 py-2 px-3 rounded-xl transition-colors duration-200 flex items-center justify-center gap-1 text-xs font-bold ${
                product.stock > 0
                  ? "bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white shadow-sm"
                  : "bg-stone-200 text-stone-400 cursor-not-allowed"
              }`}
            >
              <span>Buy Now</span>
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ScrollableRowProps {
  products: Product[];
  rowTitle: string;
  subtitle: string;
  badgeText?: string;
  isFirstRow?: boolean;
  wishlistIds: Record<string, boolean>;
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (e: React.MouseEvent, product: Product) => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
}

const ScrollableRow: React.FC<ScrollableRowProps> = ({
  products,
  rowTitle,
  subtitle,
  badgeText,
  isFirstRow = false,
  wishlistIds,
  onSelectProduct,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
}) => {
  const rowRef = useRef<HTMLDivElement>(null);

  if (!products || products.length === 0) return null;

  const scrollRow = (direction: "left" | "right") => {
    if (rowRef.current) {
      const scrollAmount = direction === "left" ? -640 : 640;
      rowRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  return (
    <div className="mb-10 last:mb-2">
      <div className="flex items-end justify-between mb-4 px-1">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="w-1.5 h-6 bg-gradient-to-b from-orange-500 to-rose-500 rounded-full" />
            <h3 className="text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight">
              {rowTitle}
            </h3>
            {badgeText && (
              <span className="bg-orange-100 text-orange-700 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                {badgeText}
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-stone-500 mt-0.5 ml-4">{subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollRow("left")}
            aria-label="Scroll left"
            className="w-9 h-9 rounded-full bg-white text-stone-700 hover:bg-orange-500 hover:text-white shadow-sm hover:shadow flex items-center justify-center transition-colors duration-200"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => scrollRow("right")}
            aria-label="Scroll right"
            className="w-9 h-9 rounded-full bg-white text-stone-700 hover:bg-orange-500 hover:text-white shadow-sm hover:shadow flex items-center justify-center transition-colors duration-200"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      <div
        ref={rowRef}
        className="overflow-x-auto overflow-y-visible pb-4 pt-1 px-1 no-scrollbar"
      >
        <div className="flex gap-4 sm:gap-5" style={{ minWidth: "min-content" }}>
          {products.map((product: Product, idx: number) => (
            <ShowcaseCard
              key={product._id}
              product={product}
              isWishlisted={!!wishlistIds[product._id]}
              priority={isFirstRow && idx < 2}
              onSelectProduct={onSelectProduct}
              onToggleWishlist={onToggleWishlist}
              onAddToCart={onAddToCart}
              onBuyNow={onBuyNow}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

const ProductShowcase: React.FC = () => {
  const navigate = useNavigate();
  const initialCached = readInitialProducts();
  const hasCachedRef = useRef<boolean>(initialCached.length > 0);

  const [products, setProducts] = useState<Product[]>(initialCached);
  const [loading, setLoading] = useState<boolean>(initialCached.length === 0);
  const [error, setError] = useState<string | null>(null);
  const [wishlistIds, setWishlistIds] = useState<Record<string, boolean>>({});
  const [showToast, setShowToast] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>("");

  const cartContext = useCart?.();
  const [localCartCount, setLocalCartCount] = useState<number>(0);
  const activeCartCount = cartContext?.getCartCount ? cartContext.getCartCount() : localCartCount;

  const fetchAllData = async (): Promise<void> => {
    try {
      if (!hasCachedRef.current) setLoading(true);
      setError(null);

      let productsList: Product[] = [];
      try {
        const homeRes = await apiClient.get("/products/home-data");
        if (Array.isArray(homeRes.data?.products)) {
          productsList = homeRes.data.products;
        }
      } catch {
        const productsResponse = await apiClient.get("/products");
        const rawData = productsResponse.data;
        productsList = Array.isArray(rawData)
          ? rawData
          : Array.isArray(rawData?.data)
            ? rawData.data
            : Array.isArray(rawData?.products)
              ? rawData.products
              : [];
      }

      const activeProducts = productsList.filter((p) => p.isActive === true).slice(0, 18);
      setProducts(activeProducts);
      hasCachedRef.current = activeProducts.length > 0;

      try {
        localStorage.setItem(SHOWCASE_CACHE_KEY, JSON.stringify(activeProducts));
      } catch {
        // Ignore storage quota error
      }
    } catch (err) {
      console.error("Error fetching data:", err);
      if (!hasCachedRef.current) {
        setError("Failed to load products");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2400);
  };

  const addToCartHandler = (product: Product): void => {
    if (product.stock === 0) return;

    if (cartContext && typeof (cartContext as any).addToCart === "function") {
      (cartContext as any).addToCart(product, 1);
    } else {
      setLocalCartCount((prev) => prev + 1);
    }

    triggerToast(`${product.name} added to your bag!`);
  };

  const handleBuyNow = (product: Product): void => {
    if (product.stock === 0) return;
    addToCartHandler(product);
    navigate("/cart");
  };

  const toggleWishlist = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    const isSaved = !wishlistIds[product._id];
    setWishlistIds((prev) => ({ ...prev, [product._id]: isSaved }));
    triggerToast(isSaved ? `Saved ${product.name} to wishlist` : `Removed from wishlist`);
  };

  const handleProductClick = (product: Product): void => {
    navigate(`/product/${product.slug || product._id}`);
  };

  const bestSellers = products.filter((p) => p.isFeatured === true).slice(0, 6);
  const newArrivals = [...products]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6);
  const allProducts = products.slice(0, 6);

  if (loading) {
    return (
      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#FFFBF5] via-[#FFF7ED] to-[#FFFBF5]">
        <div className="max-w-7xl mx-auto">
          <div className="h-8 w-56 bg-orange-200/50 rounded-full mx-auto mb-8" />
          <div className="flex gap-5 overflow-hidden">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="w-[280px] sm:w-[310px] h-[392px] bg-white/80 rounded-2xl p-4 flex-shrink-0 space-y-3"
              >
                <div className="h-56 bg-orange-100/60 rounded-xl" />
                <div className="h-4 w-3/4 bg-stone-200/70 rounded" />
                <div className="h-3 w-full bg-stone-100 rounded" />
                <div className="h-9 w-full bg-orange-200/50 rounded-xl mt-4" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-16 px-4 bg-[#FFFBF5] flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-2xl shadow-sm max-w-md">
          <p className="text-stone-800 font-bold text-base">{error}</p>
          <button
            type="button"
            onClick={fetchAllData}
            className="mt-4 bg-gradient-to-r from-orange-500 to-rose-500 text-white text-sm font-bold px-6 py-2 rounded-full shadow-sm hover:shadow"
          >
            Try Again
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="py-10 sm:py-14 px-3 sm:px-6 lg:px-8 bg-gradient-to-b from-[#FFFBF5] via-[#FFF7ED]/70 to-[#FFFBF5]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-1.5 bg-orange-100/80 text-orange-700 px-3.5 py-1 rounded-full text-xs font-bold tracking-wide uppercase mb-3">
            Kalashree Homz Exclusive
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 tracking-tight">
            Curated{" "}
            <span className="bg-gradient-to-r from-orange-600 to-rose-600 bg-clip-text text-transparent">
              Home &amp; Decor
            </span>{" "}
            Collection
          </h2>
          <p className="text-stone-500 text-xs sm:text-sm max-w-xl mx-auto mt-2">
            Handpicked pieces crafted to bring warmth, elegance, and timeless charm to every corner of your home.
          </p>
        </div>

        {activeCartCount > 0 && (
          <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-[0_10px_30px_rgba(234,88,12,0.12)] px-4 py-3 mb-8 flex justify-between items-center sticky top-24 z-30">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-500 to-rose-500 text-white flex items-center justify-center shadow-xs">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-stone-500 font-medium">Your Shopping Bag</p>
                <p className="text-sm font-extrabold text-stone-900">
                  {activeCartCount} {activeCartCount === 1 ? "Item" : "Items"} Selected
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate("/cart")}
              className="bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white font-bold px-5 py-2 rounded-full transition-colors duration-200 flex items-center gap-1.5 text-xs sm:text-sm shadow-sm"
            >
              <span>Proceed to Cart</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        )}

        <ScrollableRow
          products={bestSellers}
          rowTitle="Best Sellers"
          subtitle="Most loved pieces chosen by our customers"
          badgeText="Trending"
          isFirstRow
          wishlistIds={wishlistIds}
          onSelectProduct={handleProductClick}
          onToggleWishlist={toggleWishlist}
          onAddToCart={addToCartHandler}
          onBuyNow={handleBuyNow}
        />

        <ScrollableRow
          products={newArrivals}
          rowTitle="New Arrivals"
          subtitle="Freshly added designs for your living spaces"
          badgeText="Just In"
          wishlistIds={wishlistIds}
          onSelectProduct={handleProductClick}
          onToggleWishlist={toggleWishlist}
          onAddToCart={addToCartHandler}
          onBuyNow={handleBuyNow}
        />

        <ScrollableRow
          products={allProducts}
          rowTitle="Explore All Creations"
          subtitle="Browse our complete artisanal catalog"
          badgeText="Featured"
          wishlistIds={wishlistIds}
          onSelectProduct={handleProductClick}
          onToggleWishlist={toggleWishlist}
          onAddToCart={addToCartHandler}
          onBuyNow={handleBuyNow}
        />

        {showToast && (
          <div className="fixed bottom-5 right-5 bg-stone-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 z-50 text-xs sm:text-sm font-semibold animate-fadeUp">
            <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center flex-shrink-0">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </span>
            <span>{toastMessage}</span>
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
        .line-clamp-1 {
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translate3d(0, 12px, 0); }
          to { opacity: 1; transform: translate3d(0, 0, 0); }
        }
        .animate-fadeUp {
          will-change: transform, opacity;
          animation: fadeUp 0.22s ease-out forwards;
        }
      `}</style>
    </section>
  );
};

export default ProductShowcase;
