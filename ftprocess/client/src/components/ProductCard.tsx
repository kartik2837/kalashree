import { Link } from "react-router-dom";
import { BASE_URL } from "../api/apiClient";

interface ProductCardProps {
  product: {
    id: string;
    _id?: string;
    name: string;
    price: number;
    originalPrice?: number;
    images: string[];
    category: string;
    rating?: number;
    inStock: boolean;
    slug: string;
    description?: string;
  };
}

const FALLBACK_CARD_IMG =
  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Crect width='100%25' height='100%25' fill='%23FFF7ED'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23EA580C' font-family='sans-serif' font-size='15' font-weight='bold'%3EKalashree Homz%3C/text%3E%3C/svg%3E";

function optimizeCloudinaryCardUrl(url: string): string {
  if (url.includes("res.cloudinary.com") && url.includes("/upload/")) {
    return encodeURI(url.replace("/upload/", "/upload/w_400,q_auto,f_auto/"));
  }
  return encodeURI(url);
}

export default function ProductCard({ product }: ProductCardProps) {
  const getImageUrl = (imagePath: string): string => {
    const clean = (imagePath || "").trim();
    if (!clean) return FALLBACK_CARD_IMG;
    if (clean.startsWith("http://") || clean.startsWith("https://") || clean.startsWith("data:")) {
      return optimizeCloudinaryCardUrl(clean);
    }
    const base = (BASE_URL || "").replace(/\/$/, "");
    if (clean.startsWith("/uploads/")) return optimizeCloudinaryCardUrl(`${base}${clean}`);
    if (clean.startsWith("uploads/")) return optimizeCloudinaryCardUrl(`${base}/${clean}`);
    return optimizeCloudinaryCardUrl(`${base}/uploads/${clean.replace(/^\/+/, "")}`);
  };

  const firstImage =
    Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : "";
  const imageUrl = getImageUrl(firstImage);

  const price = Number(product.price || 0);
  const originalPrice = Number(product.originalPrice || 0);
  // const discountPct =
    originalPrice > price && price >= 0
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;

  const safeRating = Math.max(0, Math.min(5, Math.floor(Number(product.rating || 0))));

  return (
    <Link to={`/product/${product.slug || product._id || product.id}`} className="group block h-full">
      <div className="bg-white border border-stone-200/80 rounded-2xl overflow-hidden hover:shadow-lg transition-all duration-300 h-full flex flex-col">
        <div className="relative overflow-hidden bg-[#FFF9F2] h-44 flex-shrink-0">
          <img
            src={imageUrl}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              const img = e.currentTarget as HTMLImageElement;
              img.onerror = null;
              img.src = FALLBACK_CARD_IMG;
            }}
          />
{/* 
          {discountPct > 0 && product.inStock && (
            <span className="absolute top-2 left-2 bg-rose-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full">
              {discountPct}% OFF
            </span>
          )} */}

          {!product.inStock && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <span className="text-white font-bold text-xs bg-red-600 px-2.5 py-1 rounded-full">
                Out of Stock
              </span>
            </div>
          )}
        </div>

        <div className="p-3.5 flex flex-col flex-grow">
          <p className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider mb-1 truncate">
            {product.category}
          </p>
          <h3 className="font-bold text-stone-800 group-hover:text-orange-600 transition-colors text-sm line-clamp-2 min-h-[40px] mb-1">
            {product.name}
          </h3>

          {safeRating > 0 && (
            <div className="flex items-center gap-1 mb-1.5">
              <div className="flex text-amber-400 text-xs">
                {"★".repeat(safeRating)}
                {"☆".repeat(5 - safeRating)}
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 flex-wrap mt-auto pt-1">
            <span className="text-stone-900 font-extrabold text-base">
              ₹{price.toLocaleString("en-IN")}
            </span>
            {originalPrice > price && (
              <span className="text-xs text-stone-400 line-through">
                ₹{originalPrice.toLocaleString("en-IN")}
              </span>
            )}
          </div>

          {product.inStock ? (
            <p className="text-emerald-600 font-semibold text-[11px] mt-1">✓ In Stock</p>
          ) : (
            <p className="text-rose-600 font-semibold text-[11px] mt-1">✗ Out of Stock</p>
          )}
        </div>
      </div>
    </Link>
  );
}