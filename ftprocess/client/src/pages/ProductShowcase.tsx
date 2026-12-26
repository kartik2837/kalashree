import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import apiClient, { BASE_URL } from "../api/apiClient";
import { useCart } from "../context/CartContext";
import toast from "react-hot-toast";

interface Category {
  _id: string;
  name: string;
  slug: string;
}

interface Product {
  _id: string;
  name: string;
  slug?: string;
  price: number;
  sellingPrice?: number;
  mrp?: number;
  images: string[];
  media?: {
    type: "image" | "video";
    url: string;
    thumbnail?: string;
  }[];
  category: Category | string;
  stock: number;
  description: string;
  isActive: boolean;
  isFeatured?: boolean;
  createdAt: string;
}

const PRODUCTS_CACHE_KEY = "kh_home_products_v1";

const FALLBACK_PRODUCT_SVG =
  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='240'%3E%3Crect width='100%25' height='100%25' fill='%23FFF7ED'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23EA580C' font-family='sans-serif' font-size='16' font-weight='bold'%3EKalashree Homz%3C/text%3E%3C/svg%3E";

function optimizeCloudinaryUrl(url: string, width = 360): string {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }
  if (url.includes("/upload/w_") || url.includes("/upload/q_auto") || url.includes("/upload/f_auto")) {
    return url;
  }
  return url.replace("/upload/", `/upload/f_auto,q_auto:eco,w_${width},c_limit/`);
}

function buildCloudinarySrcSet(url: string): string | undefined {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return undefined;
  }
  const cleanUrl = url.replace(/\/upload\/[^/]+\//, "/upload/");
  return [240, 360, 480]
    .map((w) => `${cleanUrl.replace("/upload/", `/upload/f_auto,q_auto:eco,w_${w},c_limit/`)} ${w}w`)
    .join(", ");
}

function getRawProductImageUrl(p: Product): string {
  const base = (BASE_URL || "").replace(/\/$/, "");
  let raw = "";
  if (p.media && p.media.length > 0) {
    raw = p.media[0].thumbnail || p.media[0].url || "";
  } else if (Array.isArray(p.images) && p.images.length > 0) {
    raw = p.images[0] || "";
  }
  const trimmed = raw.trim();
  if (!trimmed) return FALLBACK_PRODUCT_SVG;
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:")
  ) {
    return encodeURI(trimmed);
  }
  if (trimmed.startsWith("/uploads/")) return encodeURI(`${base}${trimmed}`);
  if (trimmed.startsWith("uploads/")) return encodeURI(`${base}/${trimmed}`);
  return encodeURI(`${base}/uploads/${trimmed.replace(/^\/+/, "")}`);
}

function readCachedProducts(): Product[] {
  try {
    const raw = localStorage.getItem(PRODUCTS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function ProductShowcase() {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [products, setProducts] = useState<Product[]>(readCachedProducts);
  const [loading, setLoading] = useState(() => readCachedProducts().length === 0);

  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      try {
        if (readCachedProducts().length === 0) {
          setLoading(true);
        }

        const res = await apiClient.get("/products").catch(() => null);
        const payload = res?.data;
        const list: Product[] = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.products)
            ? payload.products
            : Array.isArray(payload?.data)
              ? payload.data
              : [];

        const activeList = list.filter((item) => item && item.isActive !== false);
        if (!active) return;

        if (activeList.length > 0) {
          const topEight = activeList.slice(0, 8);
          setProducts(topEight);
          try {
            localStorage.setItem(PRODUCTS_CACHE_KEY, JSON.stringify(topEight));
          } catch {
            // Ignore storage quota errors
          }
        }
      } catch {
        // Keep cached items if request fails
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProducts();
    return () => {
      active = false;
    };
  }, []);

  const buildCartPayload = (prod: Product, imgUrl: string) => {
    const selling = prod.sellingPrice ?? prod.price ?? 0;
    return {
      _id: prod._id,
      id: prod._id,
      name: prod.name,
      price: selling,
      images: imgUrl ? [imgUrl, ...(prod.images || [])] : prod.images || [],
      category: typeof prod.category === "object" ? prod.category?.name : prod.category || "Home Decor",
      stock: prod.stock ?? 10,
      description: prod.description || "",
      isActive: prod.isActive !== false,
      slug: prod.slug || prod._id,
    };
  };

  const handleAddToCart = (prod: Product, imgUrl: string) => {
    if ((prod.stock ?? 1) <= 0) {
      toast.error("Out of stock!");
      return;
    }
    addToCart(buildCartPayload(prod, imgUrl), 1, undefined);
    toast.success(`${prod.name} added to cart!`, { position: "top-center" });
  };

  const handleBuyNow = (prod: Product, imgUrl: string) => {
    if ((prod.stock ?? 1) <= 0) {
      toast.error("Out of stock!");
      return;
    }
    addToCart(buildCartPayload(prod, imgUrl), 1, undefined);
    toast.success(`Proceeding to checkout with ${prod.name}`, { position: "top-center" });
    navigate("/cart");
  };

  if (loading && products.length === 0) {
    return (
      <section className="w-full py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="h-8 w-56 bg-stone-200 rounded-lg mb-6" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="h-80 bg-white rounded-2xl border border-stone-100" />
          ))}
        </div>
      </section>
    );
  }

  if (products.length === 0) {
    return null;
  }

  return (
    <section className="w-full py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-orange-600">
            Featured Collection
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
            Popular at Kalashree Homz
          </h2>
        </div>
        <Link
          to="/products"
          className="text-xs sm:text-sm font-bold text-orange-600 hover:text-orange-700 underline underline-offset-4"
        >
          View All
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {products.map((prod) => {
          const selling = prod.sellingPrice ?? prod.price ?? 0;
          const mrp = prod.mrp ?? selling;
          const discount =
            mrp > selling ? Math.round(((mrp - selling) / mrp) * 100) : 0;
          const rawUrl = getRawProductImageUrl(prod);
          const imgSrc = optimizeCloudinaryUrl(rawUrl, 360);
          const imgSrcSet = buildCloudinarySrcSet(rawUrl);
          const productUrl = `/product/${prod.slug || prod._id}`;
          const isOutOfStock = (prod.stock ?? 1) <= 0;

          return (
            <div
              key={prod._id}
              className="group bg-white rounded-2xl border border-stone-200/80 shadow-xs hover:shadow-lg transition-shadow duration-300 overflow-hidden flex flex-col"
            >
              <Link
                to={productUrl}
                className="relative block h-44 sm:h-52 bg-gradient-to-b from-[#FFF9F2] to-[#FDF6EC] p-3"
              >
                <img
                  src={imgSrc}
                  srcSet={imgSrcSet}
                  sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 23vw"
                  alt={prod.name}
                  width={360}
                  height={240}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    const el = e.currentTarget as HTMLImageElement;
                    el.onerror = null;
                    el.removeAttribute("srcset");
                    el.src = FALLBACK_PRODUCT_SVG;
                  }}
                />
                {discount > 0 && (
                  <span className="absolute top-2.5 left-2.5 bg-gradient-to-r from-rose-500 to-orange-500 text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full shadow-2xs">
                    -{discount}%
                  </span>
                )}
              </Link>

              <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <Link to={productUrl}>
                    <h3 className="text-xs sm:text-sm font-bold text-stone-900 group-hover:text-orange-600 line-clamp-2 leading-snug">
                      {prod.name}
                    </h3>
                  </Link>

                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-sm sm:text-base font-extrabold text-stone-900">
                      ₹{selling.toLocaleString("en-IN")}
                    </span>
                    {mrp > selling && (
                      <span className="text-xs text-stone-400 line-through">
                        ₹{mrp.toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleAddToCart(prod, imgSrc)}
                    disabled={isOutOfStock}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition ${
                      isOutOfStock
                        ? "bg-stone-100 text-stone-400 cursor-not-allowed"
                        : "bg-stone-900 hover:bg-stone-800 text-white"
                    }`}
                  >
                    {isOutOfStock ? "Sold Out" : "Add to Cart"}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleBuyNow(prod, imgSrc)}
                    disabled={isOutOfStock}
                    className={`py-2 px-3 rounded-xl text-xs font-extrabold transition ${
                      isOutOfStock
                        ? "bg-stone-100 text-stone-400 cursor-not-allowed"
                        : "bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white shadow-2xs"
                    }`}
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
