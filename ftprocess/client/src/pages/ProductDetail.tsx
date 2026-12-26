// import { useState, useEffect, useRef } from "react";
// import { useParams, Link, useNavigate } from "react-router-dom";
// import { useCart } from "../context/CartContext";
// import { useAuth } from "../context/AuthContext";
// import apiClient, { BASE_URL } from "../api/apiClient";
// import toast from "react-hot-toast";
// import { FiRotateCcw, FiTruck, FiCreditCard, FiShield } from "react-icons/fi";

// interface Category {
//   _id: string;
//   name: string;
//   slug: string;
// }

// interface SizeVariant {
//   label: string;
//   sellingPrice: number;
//   mrp: number;
//   stock?: number;
//   image?: string;
//   mediaIndex?: number;
// }

// interface ColorVariant {
//   name: string;
//   colorCode?: string;
//   image?: string;
//   mediaIndex?: number;
//   sellingPrice: number;
//   mrp: number;
//   stock?: number;
// }

// interface HighlightItem {
//   heading?: string;
//   detail: string;
// }

// interface ReviewItem {
//   _id?: string;
//   userName: string;
//   rating: number;
//   title?: string;
//   comment: string;
//   createdAt: string;
//   verified?: boolean;
// }

// interface Product {
//   _id: string;
//   name: string;
//   slug?: string;
//   brand?: string;
//   model?: string;
//   sku?: string;
//   price?: number;
//   sellingPrice?: number;
//   mrp?: number;
//   images: string[];
//   media?: {
//     type: "image" | "video";
//     url: string;
//     publicId?: string;
//     thumbnail?: string;
//   }[];
//   category: Category | string;
//   stock: number;
//   description: string;
//   isActive: boolean;
//   isFeatured?: boolean;
//   sizes?: string[];
//   sizeVariants?: SizeVariant[];
//   colorVariants?: ColorVariant[];
//   aboutThisItem?: HighlightItem[];
//   reviews?: ReviewItem[];
//   returnPolicy?: string;
//   deliveryInfo?: string;
//   rating?: number;
//   numReviews?: number;
//   subcategory?: string;
//   specifications?: Record<string, any>;
//   [key: string]: any;
//   createdAt: string;
// }

// interface CartItemType {
//   productId: string;
//   quantity: number;
// }

// const FALLBACK_DETAIL_IMG =
//   "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='450'%3E%3Crect width='100%25' height='100%25' fill='%23FFF7ED'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23EA580C' font-family='sans-serif' font-size='20' font-weight='bold'%3EKalashree Homz%3C/text%3E%3C/svg%3E";

// const IGNORED_META_KEYS = new Set([
//   "_id",
//   "__v",
//   "name",
//   "slug",
//   "price",
//   "sellingPrice",
//   "mrp",
//   "originalPrice",
//   "images",
//   "media",
//   "category",
//   "stock",
//   "description",
//   "isActive",
//   "isFeatured",
//   "sizes",
//   "sizeVariants",
//   "colorVariants",
//   "aboutThisItem",
//   "reviews",
//   "rating",
//   "numReviews",
//   "specifications",
//   "createdAt",
//   "updatedAt",
//   "returnPolicy",
//   "deliveryInfo",
// ]);

// const LABEL_OVERRIDES: Record<string, string> = {
//   packContents: "Package Contents",
//   careInstructions: "Care Instructions",
//   threadCount: "Thread Count",
//   gsm: "GSM",
//   countryOfOrigin: "Country of Origin",
//   sku: "SKU",
// };

// function humanizeKey(key: string): string {
//   if (LABEL_OVERRIDES[key]) return LABEL_OVERRIDES[key];
//   return key
//     .replace(/([A-Z])/g, " $1")
//     .replace(/[_-]+/g, " ")
//     .replace(/\b\w/g, (ch) => ch.toUpperCase())
//     .trim();
// }

// function formatDetailValue(val: unknown): string {
//   if (val === null || val === undefined) return "";
//   if (typeof val === "boolean") return val ? "Yes" : "No";
//   if (typeof val === "number") return Number.isFinite(val) ? String(val) : "";
//   if (typeof val === "string") return val.trim();
//   if (Array.isArray(val)) {
//     return val
//       .map((item) => {
//         if (typeof item === "string" || typeof item === "number") return String(item).trim();
//         if (item && typeof item === "object") {
//           return item.heading && item.detail
//             ? `${item.heading}: ${item.detail}`
//             : Object.values(item).filter(Boolean).join(" - ");
//         }
//         return "";
//       })
//       .filter(Boolean)
//       .join(", ");
//   }
//   if (typeof val === "object") {
//     return Object.entries(val)
//       .filter(([, v]) => v !== null && v !== undefined && String(v).trim() !== "")
//       .map(([k, v]) => `${humanizeKey(k)}: ${formatDetailValue(v)}`)
//       .join(" | ");
//   }
//   return String(val).trim();
// }

// function extractProductFromResponse(payload: any): Product | null {
//   if (!payload || typeof payload !== "object") return null;
//   const candidate =
//     payload.product && typeof payload.product === "object"
//       ? payload.product
//       : payload.data && typeof payload.data === "object" && !Array.isArray(payload.data)
//         ? payload.data
//         : payload;

//   if (candidate && (candidate._id || candidate.name)) {
//     return {
//       ...candidate,
//       images: Array.isArray(candidate.images) ? candidate.images : [],
//       stock: typeof candidate.stock === "number" ? candidate.stock : 10,
//       description: candidate.description || "",
//       isActive: candidate.isActive !== false,
//       createdAt: candidate.createdAt || new Date().toISOString(),
//     } as Product;
//   }
//   return null;
// }

// function extractProductsList(payload: any): Product[] {
//   if (!payload) return [];
//   if (Array.isArray(payload)) return payload;
//   if (Array.isArray(payload.products)) return payload.products;
//   if (Array.isArray(payload.data)) return payload.data;
//   if (payload.data && Array.isArray(payload.data.products)) return payload.data.products;
//   return [];
// }

// export default function ProductDetail() {
//   const { slug } = useParams<{ slug: string }>();
//   const navigate = useNavigate();
//   const { addToCart, cartItems } = useCart();
//   const auth = useAuth?.();

//   const [product, setProduct] = useState<Product | null>(null);
//   const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   const [currentIndex, setCurrentIndex] = useState(0);
//   const [overrideImage, setOverrideImage] = useState<string | null>(null);
//   const [isAutoPlay, setIsAutoPlay] = useState(true);
//   const autoPlayRef = useRef<number | null>(null);
//   const resumeTimeoutRef = useRef<number | null>(null);

//   const [quantity, setQuantity] = useState(1);
//   const [showAllHighlights, setShowAllHighlights] = useState(true);
//   const [showFullDescription, setShowFullDescription] = useState(false);

//   const [selectedSize, setSelectedSize] = useState<string>("");
//   const [selectedColor, setSelectedColor] = useState<ColorVariant | null>(null);
//   const [showSizeError, setShowSizeError] = useState(false);

//   const [isWishlisted, setIsWishlisted] = useState(false);
//   const [pincode, setPincode] = useState("");
//   const [deliveryAvailable, setDeliveryAvailable] = useState<boolean | null>(null);

//   const [zoomPos, setZoomPos] = useState<{ x: number; y: number; active: boolean }>({
//     x: 50,
//     y: 50,
//     active: false,
//   });

//   const [reviews, setReviews] = useState<ReviewItem[]>([]);
//   const [avgRating, setAvgRating] = useState<number>(0);
//   const [reviewFormOpen, setReviewFormOpen] = useState(false);
//   const [submittingReview, setSubmittingReview] = useState(false);
//   const [reviewRating, setReviewRating] = useState<number>(5);
//   const [hoverRating, setHoverRating] = useState<number>(0);
//   const [reviewerName, setReviewerName] = useState<string>("");
//   const [reviewTitle, setReviewTitle] = useState<string>("");
//   const [reviewComment, setReviewComment] = useState<string>("");
//   const [filterStars, setFilterStars] = useState<number | null>(null);
//   const [sortReviews, setSortReviews] = useState<"newest" | "highest" | "lowest">("newest");

//   const reviewsSectionRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     const loggedInName = auth?.user?.fullName || auth?.user?.name || "";
//     if (loggedInName && !reviewerName) {
//       setReviewerName(loggedInName);
//     }
//   }, [auth?.user]);

//   const getImageUrl = (path: string) => {
//     const trimmed = (path || "").trim();
//     if (!trimmed) return FALLBACK_DETAIL_IMG;
//     if (
//       trimmed.startsWith("http://") ||
//       trimmed.startsWith("https://") ||
//       trimmed.startsWith("data:")
//     ) {
//       return encodeURI(trimmed);
//     }
//     const cleanBase = (BASE_URL || "").replace(/\/$/, "");
//     if (trimmed.startsWith("/uploads/")) return encodeURI(`${cleanBase}${trimmed}`);
//     if (trimmed.startsWith("uploads/")) return encodeURI(`${cleanBase}/${trimmed}`);
//     return encodeURI(`${cleanBase}/uploads/${trimmed.replace(/^\/+/, "")}`);
//   };

//   const getMediaItems = (prod: Product | null) => {
//     if (!prod) return [];
//     if (prod.media && prod.media.length > 0) {
//       return prod.media.map((item) => ({
//         ...item,
//         url: item.url ? getImageUrl(item.url) : "",
//         thumbnail: item.thumbnail
//           ? getImageUrl(item.thumbnail)
//           : item.url
//             ? getImageUrl(item.url)
//             : "",
//       }));
//     }
//     if (prod.images && prod.images.length > 0) {
//       return prod.images.map((img) => ({
//         type: "image" as const,
//         url: getImageUrl(img),
//         thumbnail: getImageUrl(img),
//       }));
//     }
//     return [];
//   };

//   const resolveVariantImageUrl = (
//     prod: Product,
//     variant: { image?: string; mediaIndex?: number } | undefined | null,
//     fallbackIndex: number = -1
//   ): string => {
//     const items = getMediaItems(prod);
//     if (!variant && fallbackIndex < 0) return "";

//     if (variant) {
//       if (
//         typeof variant.mediaIndex === "number" &&
//         variant.mediaIndex >= 0 &&
//         items[variant.mediaIndex]
//       ) {
//         return items[variant.mediaIndex].url;
//       }
//       if (variant.image) {
//         return getImageUrl(variant.image);
//       }
//     }

//     if (fallbackIndex >= 0 && items[fallbackIndex]) {
//       return items[fallbackIndex].url;
//     }

//     return "";
//   };

//   const switchGalleryToVariant = (
//     prod: Product,
//     variant: { image?: string; mediaIndex?: number } | undefined | null,
//     fallbackIndex: number = -1
//   ) => {
//     const items = getMediaItems(prod);
//     if (items.length === 0) return;

//     if (
//       variant &&
//       typeof variant.mediaIndex === "number" &&
//       variant.mediaIndex >= 0 &&
//       items[variant.mediaIndex]
//     ) {
//       setOverrideImage(null);
//       setCurrentIndex(variant.mediaIndex);
//       setIsAutoPlay(false);
//       return;
//     }

//     if (variant && variant.image) {
//       const targetUrl = getImageUrl(variant.image);
//       const foundIdx = items.findIndex((m) => m.url === targetUrl || m.thumbnail === targetUrl);
//       if (foundIdx >= 0) {
//         setOverrideImage(null);
//         setCurrentIndex(foundIdx);
//       } else {
//         setOverrideImage(targetUrl);
//       }
//       setIsAutoPlay(false);
//       return;
//     }

//     if (fallbackIndex >= 0 && items.length > 1) {
//       const targetIdx = fallbackIndex % items.length;
//       setOverrideImage(null);
//       setCurrentIndex(targetIdx);
//       setIsAutoPlay(false);
//     }
//   };

//   const fetchLiveReviews = async (productId: string, initialProd?: Product) => {
//     try {
//       const res = await apiClient.get(`/products/${productId}/reviews`);
//       if (res.data?.success) {
//         const list: ReviewItem[] = Array.isArray(res.data.reviews) ? res.data.reviews : [];
//         setReviews(list);
//         if (list.length > 0) {
//           const computed = Number(
//             (list.reduce((s, r) => s + Number(r.rating || 0), 0) / list.length).toFixed(1)
//           );
//           setAvgRating(res.data.rating || computed);
//         } else {
//           setAvgRating(0);
//         }
//         return;
//       }
//     } catch {
//       // Fallback to product's own reviews array
//     }

//     const realList = Array.isArray(initialProd?.reviews) ? initialProd!.reviews : [];
//     setReviews(realList);
//     if (realList.length > 0) {
//       setAvgRating(
//         Number(
//           (realList.reduce((s, r) => s + Number(r.rating || 0), 0) / realList.length).toFixed(1)
//         )
//       );
//     } else {
//       setAvgRating(0);
//     }
//   };

//   useEffect(() => {
//     if (slug) {
//       fetchProductDetails(slug);
//     } else {
//       setError("Product not found");
//       setLoading(false);
//     }
//   }, [slug]);

//   const fetchProductDetails = async (targetSlug: string) => {
//     try {
//       setLoading(true);
//       setError(null);

//       let foundProduct: Product | null = null;
//       let productsArray: Product[] = [];

//       // 1. Direct single-product endpoint first
//       try {
//         const singleRes = await apiClient.get(`/products/${encodeURIComponent(targetSlug)}`);
//         foundProduct = extractProductFromResponse(singleRes.data);
//       } catch {
//         // Fallback to list lookup below
//       }

//       // 2. Fetch catalog list for fallback match & related products
//       try {
//         const listRes = await apiClient.get("/products");
//         productsArray = extractProductsList(listRes.data);
//       } catch {
//         // Ignore if list request fails
//       }

//       const activeProducts = productsArray.filter((p) => p && p.isActive !== false);

//       if (!foundProduct && activeProducts.length > 0) {
//         const normalizedSlug = targetSlug.toLowerCase();
//         foundProduct =
//           activeProducts.find((p) => p?.slug?.toLowerCase() === normalizedSlug) ||
//           activeProducts.find((p) => p?._id?.toLowerCase() === normalizedSlug) ||
//           null;
//       }

//       if (foundProduct) {
//         setProduct(foundProduct);
//         setCurrentIndex(0);
//         setOverrideImage(null);
//         await fetchLiveReviews(foundProduct._id, foundProduct);

//         if (foundProduct.sizeVariants && foundProduct.sizeVariants.length > 0) {
//           const firstSize = foundProduct.sizeVariants[0];
//           setSelectedSize(firstSize.label);
//           switchGalleryToVariant(foundProduct, firstSize, 0);
//         } else if (foundProduct.sizes && foundProduct.sizes.length > 0) {
//           setSelectedSize(foundProduct.sizes[0]);
//           switchGalleryToVariant(foundProduct, null, 0);
//         } else {
//           setSelectedSize("");
//         }

//         if (foundProduct.colorVariants && foundProduct.colorVariants.length > 0) {
//           setSelectedColor(foundProduct.colorVariants[0]);
//         } else {
//           setSelectedColor(null);
//         }

//         const catId =
//           typeof foundProduct.category === "object"
//             ? foundProduct.category?._id
//             : foundProduct.category;
//         let related = catId
//           ? activeProducts.filter((p) => {
//               const pCat = typeof p.category === "object" ? p.category?._id : p.category;
//               return pCat === catId && p._id !== foundProduct!._id;
//             })
//           : [];
//         if (related.length === 0) {
//           related = activeProducts.filter((p) => p._id !== foundProduct!._id).slice(0, 4);
//         }
//         setRelatedProducts(related.slice(0, 4));
//       } else {
//         setError(`Product "${targetSlug}" not found.`);
//       }
//     } catch (err: any) {
//       setError(err?.message || "Failed to load product details.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (!product) return;

//     const brandName = product.brand || "Kalashree Homz";
//     const catName =
//       typeof product.category === "object" ? product.category.name : "Home Linens";
//     const activeSelling =
//       product.sizeVariants?.find((sv) => sv.label === selectedSize)?.sellingPrice ??
//       selectedColor?.sellingPrice ??
//       product.sellingPrice ??
//       product.price ??
//       0;

//     const pageTitle = `Buy ${product.name} Online | ${brandName}`;
//     const cleanDesc = (product.description || `${product.name} by ${brandName} — ${catName}`)
//       .replace(/\s+/g, " ")
//       .trim()
//       .slice(0, 158);
//     const canonicalUrl = `https://www.kalashreehomz.co/product/${product.slug || product._id}`;
//     const primaryImage =
//       overrideImage ||
//       (product.media?.[0]?.url ? getImageUrl(product.media[0].url) : "") ||
//       (product.images?.[0]
//         ? getImageUrl(product.images[0])
//         : "https://www.kalashreehomz.co/og-image.png");

//     document.title = pageTitle;

//     const upsertMeta = (attr: "name" | "property", key: string, content: string) => {
//       let el = document.querySelector(`meta[${attr}="${key}"]`);
//       if (!el) {
//         el = document.createElement("meta");
//         el.setAttribute(attr, key);
//         document.head.appendChild(el);
//       }
//       el.setAttribute("content", content);
//     };

//     upsertMeta("name", "description", cleanDesc);
//     upsertMeta("property", "og:type", "product");
//     upsertMeta("property", "og:title", pageTitle);
//     upsertMeta("property", "og:description", cleanDesc);
//     upsertMeta("property", "og:url", canonicalUrl);
//     upsertMeta("property", "og:image", primaryImage);
//     upsertMeta("name", "twitter:title", pageTitle);
//     upsertMeta("name", "twitter:description", cleanDesc);
//     upsertMeta("name", "twitter:image", primaryImage);

//     let canonicalEl = document.querySelector('link[rel="canonical"]');
//     if (!canonicalEl) {
//       canonicalEl = document.createElement("link");
//       canonicalEl.setAttribute("rel", "canonical");
//       document.head.appendChild(canonicalEl);
//     }
//     canonicalEl.setAttribute("href", canonicalUrl);

//     const scriptId = "kalashree-product-jsonld";
//     let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
//     if (!scriptEl) {
//       scriptEl = document.createElement("script");
//       scriptEl.id = scriptId;
//       scriptEl.type = "application/ld+json";
//       document.head.appendChild(scriptEl);
//     }

//     const productSchema: Record<string, any> = {
//       "@context": "https://schema.org",
//       "@type": "Product",
//       name: product.name,
//       image: [primaryImage],
//       description: cleanDesc,
//       sku: product.sku || product._id,
//       brand: {
//         "@type": "Brand",
//         name: brandName,
//       },
//       category: catName,
//       offers: {
//         "@type": "Offer",
//         url: canonicalUrl,
//         priceCurrency: "INR",
//         price: Number(activeSelling || 0).toFixed(2),
//         availability:
//           product.stock > 0
//             ? "https://schema.org/InStock"
//             : "https://schema.org/OutOfStock",
//         seller: {
//           "@type": "Organization",
//           name: "Kalashree Homz",
//         },
//       },
//     };

//     if (reviews.length > 0 && avgRating > 0) {
//       productSchema.aggregateRating = {
//         "@type": "AggregateRating",
//         ratingValue: avgRating,
//         reviewCount: reviews.length,
//       };
//     }

//     const breadcrumbSchema = {
//       "@context": "https://schema.org",
//       "@type": "BreadcrumbList",
//       itemListElement: [
//         {
//           "@type": "ListItem",
//           position: 1,
//           name: "Home",
//           item: "https://www.kalashreehomz.co/",
//         },
//         {
//           "@type": "ListItem",
//           position: 2,
//           name: catName,
//           item: "https://www.kalashreehomz.co/products",
//         },
//         {
//           "@type": "ListItem",
//           position: 3,
//           name: product.name,
//           item: canonicalUrl,
//         },
//       ],
//     };

//     scriptEl.textContent = JSON.stringify([productSchema, breadcrumbSchema]);

//     return () => {
//       const existing = document.getElementById(scriptId);
//       if (existing) existing.remove();
//     };
//   }, [product, selectedSize, selectedColor, overrideImage, reviews.length, avgRating]);

//   const handleSelectSize = (sizeLabel: string, sizeIndex: number) => {
//     setSelectedSize(sizeLabel);
//     setShowSizeError(false);
//     if (product) {
//       const matchedSizeVar = product.sizeVariants?.find((sv) => sv.label === sizeLabel);
//       switchGalleryToVariant(product, matchedSizeVar, sizeIndex);
//     }
//   };

//   const handleSelectColor = (cv: ColorVariant, colorIndex: number) => {
//     setSelectedColor(cv);
//     if (product) {
//       switchGalleryToVariant(product, cv, colorIndex);
//     }
//   };

//   const getActivePricing = () => {
//     if (!product) return { sellingPrice: 0, mrp: 0, discount: 0 };

//     const matchedSizeVar = product.sizeVariants?.find((sv) => sv.label === selectedSize);

//     let activeSelling = product.sellingPrice ?? product.price ?? 0;
//     let activeMrp = product.mrp ?? activeSelling;

//     if (matchedSizeVar) {
//       activeSelling = matchedSizeVar.sellingPrice;
//       activeMrp = matchedSizeVar.mrp;
//     } else if (selectedColor) {
//       activeSelling = selectedColor.sellingPrice;
//       activeMrp = selectedColor.mrp;
//     }

//     const discount =
//       activeMrp > activeSelling ? Math.round(((activeMrp - activeSelling) / activeMrp) * 100) : 0;

//     return { sellingPrice: activeSelling, mrp: activeMrp, discount };
//   };

//   const mediaItems = getMediaItems(product);
//   const selectedMedia = mediaItems[currentIndex] || null;
//   const isVideo = !overrideImage && selectedMedia?.type === "video";

//   useEffect(() => {
//     if (isAutoPlay && !overrideImage && mediaItems.length > 1 && !isVideo) {
//       autoPlayRef.current = window.setInterval(() => {
//         setCurrentIndex((prev) => (prev + 1) % mediaItems.length);
//       }, 4500);
//     }
//     return () => {
//       if (autoPlayRef.current) clearInterval(autoPlayRef.current);
//     };
//   }, [isAutoPlay, overrideImage, mediaItems.length, isVideo, currentIndex]);

//   const goToPrev = () => {
//     setOverrideImage(null);
//     setCurrentIndex((prev) => (prev - 1 + mediaItems.length) % mediaItems.length);
//     setIsAutoPlay(false);
//   };

//   const goToNext = () => {
//     setOverrideImage(null);
//     setCurrentIndex((prev) => (prev + 1) % mediaItems.length);
//     setIsAutoPlay(false);
//   };

//   const handleThumbnailClick = (index: number) => {
//     setOverrideImage(null);
//     setCurrentIndex(index);
//     setIsAutoPlay(false);
//     if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current);
//     resumeTimeoutRef.current = window.setTimeout(() => setIsAutoPlay(true), 7000);
//   };

//   const handleMouseMoveZoom = (e: React.MouseEvent<HTMLDivElement>) => {
//     const rect = e.currentTarget.getBoundingClientRect();
//     const x = ((e.clientX - rect.left) / rect.width) * 100;
//     const y = ((e.clientY - rect.top) / rect.height) * 100;
//     setZoomPos({ x, y, active: true });
//   };

//   const allSizes =
//     product?.sizeVariants && product.sizeVariants.length > 0
//       ? product.sizeVariants.map((sv) => sv.label)
//       : product?.sizes || [];

//   const handleAddToCart = () => {
//     if (!product) return toast.error("Product not found");
//     if (product.stock === 0) return toast.error("Out of stock!");
//     if (allSizes.length > 0 && !selectedSize) {
//       setShowSizeError(true);
//       return;
//     }
//     setShowSizeError(false);

//     const { sellingPrice } = getActivePricing();
//     const variantLabel = [selectedSize, selectedColor?.name].filter(Boolean).join(" / ");
//     const activeImg = overrideImage || selectedMedia?.url || product.images?.[0] || "";

//     const productForCart = {
//       _id: product._id,
//       id: product._id,
//       name: variantLabel ? `${product.name} (${variantLabel})` : product.name,
//       price: sellingPrice,
//       images: activeImg ? [activeImg, ...(product.images || [])] : product.images || [],
//       category: typeof product.category === "object" ? product.category.name : product.category,
//       stock: product.stock,
//       description: product.description,
//       isActive: product.isActive,
//       slug: product.slug || product._id,
//       selectedSize: variantLabel || selectedSize,
//     };

//     addToCart(productForCart, quantity, variantLabel || selectedSize);
//     toast.success(`Added ${quantity} × ${product.name} to cart!`, { position: "top-center" });
//     setQuantity(1);
//   };

//   const handleBuyNow = () => {
//     if (!product) return;
//     if (product.stock === 0) return toast.error("Out of stock!");
//     if (allSizes.length > 0 && !selectedSize) {
//       setShowSizeError(true);
//       return;
//     }
//     handleAddToCart();
//     setTimeout(() => navigate("/cart"), 350);
//   };

//   const handleRelatedAddToCart = (p: Product) => {
//     if (p.stock === 0) return toast.error("Out of stock!");
//     addToCart(
//       {
//         _id: p._id,
//         id: p._id,
//         name: p.name,
//         price: p.sellingPrice ?? p.price ?? 0,
//         images: p.images || [],
//         category: typeof p.category === "object" ? p.category.name : p.category,
//         stock: p.stock,
//         description: p.description,
//         isActive: p.isActive,
//         slug: p.slug || p._id,
//       },
//       1,
//       undefined
//     );
//     toast.success(`${p.name} added to cart!`, { position: "top-center" });
//   };

//   const toggleWishlist = () => {
//     setIsWishlisted(!isWishlisted);
//     toast.success(isWishlisted ? "Removed from wishlist" : "Saved to wishlist", {
//       position: "top-center",
//     });
//   };

//   const checkDelivery = () => {
//     if (pincode.length === 6) {
//       setDeliveryAvailable(true);
//       toast.success("Delivery available to this pincode!", { position: "top-center" });
//     } else {
//       setDeliveryAvailable(false);
//       toast.error("Please enter a valid 6-digit pincode", { position: "top-center" });
//     }
//   };

//   const handleReviewSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!product) return;
//     if (!reviewerName.trim()) return toast.error("Please enter your name");
//     if (!reviewComment.trim()) return toast.error("Please write your review");

//     setSubmittingReview(true);
//     try {
//       const response = await apiClient.post(`/products/${product._id}/reviews`, {
//         userName: reviewerName.trim(),
//         rating: reviewRating,
//         title: reviewTitle.trim(),
//         comment: reviewComment.trim(),
//         verified: Boolean(auth?.isAuthenticated),
//       });

//       if (response.data?.success) {
//         const updatedList: ReviewItem[] = response.data.reviews || [];
//         setReviews(updatedList);
//         const computedAvg =
//           updatedList.length > 0
//             ? Number(
//                 (
//                   updatedList.reduce((s, r) => s + Number(r.rating || 0), 0) /
//                   updatedList.length
//                 ).toFixed(1)
//               )
//             : reviewRating;
//         setAvgRating(response.data.rating || computedAvg);
//         setReviewTitle("");
//         setReviewComment("");
//         setReviewRating(5);
//         setReviewFormOpen(false);
//         toast.success("Review published!", { position: "top-center" });
//       }
//     } catch (err: any) {
//       toast.error(err?.response?.data?.message || "Failed to submit review. Please try again.");
//     } finally {
//       setSubmittingReview(false);
//     }
//   };

//   const hasReviews = reviews.length > 0;

//   const starBreakdown = [5, 4, 3, 2, 1].map((star) => {
//     const count = reviews.filter((r) => Math.round(r.rating) === star).length;
//     const pct = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
//     return { star, count, pct };
//   });

//   const displayedReviews = (() => {
//     const filtered = filterStars
//       ? reviews.filter((r) => Math.round(r.rating) === filterStars)
//       : [...reviews];
//     if (sortReviews === "highest") {
//       filtered.sort((a, b) => b.rating - a.rating);
//     } else if (sortReviews === "lowest") {
//       filtered.sort((a, b) => a.rating - b.rating);
//     }
//     return filtered;
//   })();

//   const renderStarIcons = (score: number, sizeClass = "w-4 h-4") => (
//     <div className="inline-flex items-center gap-0.5 text-amber-400">
//       {[1, 2, 3, 4, 5].map((n) => (
//         <svg
//           key={n}
//           className={`${sizeClass} ${n <= Math.round(score) ? "text-amber-400" : "text-stone-200"}`}
//           fill="currentColor"
//           viewBox="0 0 20 20"
//         >
//           <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
//         </svg>
//       ))}
//     </div>
//   );

//   if (loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-[#FFFBF5]">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-14 w-14 border-4 border-orange-500 border-t-transparent mx-auto"></div>
//           <p className="mt-4 text-stone-600 font-medium">Loading product details...</p>
//         </div>
//       </div>
//     );
//   }

//   if (error || !product) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-[#FFFBF5]">
//         <div className="text-center max-w-lg mx-auto p-8 bg-white rounded-3xl shadow-md">
//           <h1 className="text-2xl font-bold text-stone-800 mb-2">Product Not Found</h1>
//           <p className="text-stone-500 mb-5">{error || "We couldn't find this item."}</p>
//           <Link
//             to="/products"
//             className="bg-gradient-to-r from-orange-500 to-rose-500 text-white font-bold px-6 py-2.5 rounded-full inline-block"
//           >
//             Browse Collection
//           </Link>
//         </div>
//       </div>
//     );
//   }

//   const { sellingPrice, mrp, discount } = getActivePricing();
//   const categoryName =
//     typeof product.category === "object" ? product.category.name : "Home Decor";
//   const currentCartQty =
//     (cartItems as CartItemType[]).find((item) => String(item.productId) === String(product._id))
//       ?.quantity || 0;
//   const maxAvailable = Math.max(0, product.stock - currentCartQty);
//   const mainDisplayImage = overrideImage || selectedMedia?.url || "";

//   const dynamicDetails: { label: string; value: string }[] = [];
//   const seenNormalizedLabels = new Set<string>();

//   const addDetailEntry = (rawKey: string, rawValue: unknown) => {
//     const label = humanizeKey(rawKey);
//     const norm = label.toLowerCase();
//     if (!label || seenNormalizedLabels.has(norm)) return;
//     const formatted = formatDetailValue(rawValue);
//     if (!formatted) return;
//     seenNormalizedLabels.add(norm);
//     dynamicDetails.push({ label, value: formatted });
//   };

//   if (product.specifications && typeof product.specifications === "object") {
//     for (const [k, v] of Object.entries(product.specifications)) {
//       addDetailEntry(k, v);
//     }
//   }

//   for (const [k, v] of Object.entries(product)) {
//     if (IGNORED_META_KEYS.has(k)) continue;
//     addDetailEntry(k, v);
//   }

//   const returnLabel =
//     product.returnPolicy && product.returnPolicy !== "10 days Returnable"
//       ? product.returnPolicy
//       : "7 Days Returnable";

//   const trustHighlights = [
//     { icon: FiRotateCcw, label: returnLabel, sub: "Easy exchange" },
//     { icon: FiTruck, label: product.deliveryInfo || "Free Delivery", sub: "Pan-India shipping" },
//     { icon: FiCreditCard, label: "Pay on Delivery", sub: "Cash & UPI" },
//     { icon: FiShield, label: "Secure Transaction", sub: "100% protected" },
//   ];

//   return (
//     <div className="min-h-screen bg-gradient-to-b from-[#FFFBF5] via-[#FFF7ED]/50 to-[#FFFBF5] font-sans">
//       <div className="h-24 md:h-28"></div>

//       <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6">
//         <nav className="text-xs sm:text-sm text-stone-500 mb-5 flex items-center flex-wrap gap-1.5">
//           <Link to="/" className="hover:text-orange-600 transition font-medium">
//             Home
//           </Link>
//           <span>›</span>
//           <Link to="/products" className="hover:text-orange-600 transition font-medium">
//             {categoryName}
//           </Link>
//           <span>›</span>
//           <span className="text-stone-800 font-semibold line-clamp-1">{product.name}</span>
//         </nav>

//         <div className="bg-white rounded-3xl shadow-[0_12px_45px_-12px_rgba(28,25,23,0.09)] p-4 sm:p-6 lg:p-9">
//           <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
//             {/* LEFT COLUMN: GALLERY */}
//             <div className="lg:col-span-5">
//               <div className="lg:sticky lg:top-28 flex flex-col-reverse sm:flex-row gap-3">
//                 {mediaItems.length > 1 && (
//                   <div className="flex sm:flex-col gap-2 overflow-x-auto sm:overflow-y-auto sm:max-h-[470px] no-scrollbar py-1">
//                     {mediaItems.map((item, idx) => {
//                       const isActiveThumb = !overrideImage && currentIndex === idx;
//                       return (
//                         <button
//                           key={idx}
//                           type="button"
//                           onClick={() => handleThumbnailClick(idx)}
//                           className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all duration-200 ${
//                             isActiveThumb
//                               ? "border-orange-500 ring-2 ring-orange-400/40 scale-105 shadow-sm"
//                               : "border-stone-200 hover:border-orange-300 opacity-75 hover:opacity-100"
//                           }`}
//                         >
//                           <img
//                             src={item.thumbnail || item.url}
//                             alt={`${product.name} view ${idx + 1}`}
//                             loading="lazy"
//                             decoding="async"
//                             className="w-full h-full object-cover"
//                             onError={(e) => {
//                               const img = e.currentTarget as HTMLImageElement;
//                               img.onerror = null;
//                               img.src = FALLBACK_DETAIL_IMG;
//                             }}
//                           />
//                         </button>
//                       );
//                     })}
//                   </div>
//                 )}

//                 <div
//                   onMouseMove={handleMouseMoveZoom}
//                   onMouseLeave={() => setZoomPos((prev) => ({ ...prev, active: false }))}
//                   className="relative flex-1 bg-gradient-to-b from-[#FFF9F2] to-[#FDF6EC] rounded-2xl overflow-hidden flex items-center justify-center min-h-[340px] sm:min-h-[460px] p-4 group cursor-zoom-in"
//                 >
//                   {(selectedSize || selectedColor) && (
//                     <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 bg-white/95 backdrop-blur-md text-stone-900 text-[11px] font-extrabold px-3 py-1 rounded-full shadow-xs">
//                       {selectedSize && <span>Size: {selectedSize}</span>}
//                       {selectedSize && selectedColor && <span className="text-stone-300">•</span>}
//                       {selectedColor && <span>{selectedColor.name}</span>}
//                     </div>
//                   )}

//                   {discount > 0 && (
//                     <span className="absolute top-3 right-3 z-10 bg-gradient-to-r from-rose-500 to-orange-500 text-white text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-xs">
//                       {discount}% OFF
//                     </span>
//                   )}

//                   {isVideo && selectedMedia ? (
//                     <video
//                       src={selectedMedia.url}
//                       controls
//                       autoPlay
//                       poster={selectedMedia.thumbnail || ""}
//                       className="w-full h-auto max-h-[450px] object-contain rounded-xl cursor-default"
//                     />
//                   ) : mainDisplayImage ? (
//                     <img
//                       key={mainDisplayImage}
//                       src={mainDisplayImage}
//                       alt={product.name}
//                       decoding="async"
//                       style={
//                         zoomPos.active
//                           ? {
//                               transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
//                               transform: "scale(1.65)",
//                             }
//                           : undefined
//                       }
//                       className="w-full h-auto max-h-[450px] object-contain select-none transition-transform duration-150 ease-out animate-fadeImg"
//                       draggable={false}
//                       onError={(e) => {
//                         const img = e.currentTarget as HTMLImageElement;
//                         img.onerror = null;
//                         img.src = FALLBACK_DETAIL_IMG;
//                       }}
//                     />
//                   ) : (
//                     <p className="text-stone-400 text-sm">No media available</p>
//                   )}

//                   {mediaItems.length > 1 && !isVideo && (
//                     <>
//                       <button
//                         type="button"
//                         onClick={(e) => {
//                           e.stopPropagation();
//                           goToPrev();
//                         }}
//                         aria-label="Previous image"
//                         className="absolute left-2.5 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-orange-500 hover:text-white text-stone-700 w-9 h-9 rounded-full shadow-md flex items-center justify-center transition opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
//                       >
//                         ‹
//                       </button>
//                       <button
//                         type="button"
//                         onClick={(e) => {
//                           e.stopPropagation();
//                           goToNext();
//                         }}
//                         aria-label="Next image"
//                         className="absolute right-2.5 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-orange-500 hover:text-white text-stone-700 w-9 h-9 rounded-full shadow-md flex items-center justify-center transition opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
//                       >
//                         ›
//                       </button>
//                     </>
//                   )}
//                 </div>
//               </div>
//             </div>

//             {/* RIGHT COLUMN: PRODUCT DETAILS */}
//             <div className="lg:col-span-7 flex flex-col">
//               <div className="flex items-center justify-between gap-2">
//                 <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-orange-700 tracking-[0.14em] uppercase bg-orange-50 px-3 py-1 rounded-full">
//                   {product.brand || "KALASHREE HOMZ"}
//                 </span>

//                 <button
//                   type="button"
//                   onClick={toggleWishlist}
//                   aria-label="Wishlist"
//                   className={`p-2 rounded-full transition-all ${
//                     isWishlisted
//                       ? "bg-rose-50 text-rose-500"
//                       : "bg-stone-100/80 text-stone-400 hover:text-rose-500 hover:bg-rose-50"
//                   }`}
//                 >
//                   <svg
//                     className={`w-5 h-5 ${isWishlisted ? "fill-current" : "fill-none"}`}
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth={2}
//                       d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
//                     />
//                   </svg>
//                 </button>
//               </div>

//               <h1 className="text-xl sm:text-2xl lg:text-[26px] font-bold text-stone-900 leading-snug mt-2">
//                 {product.name}
//               </h1>

//               <div className="flex items-center flex-wrap gap-2.5 mt-2.5 pb-3.5 border-b border-stone-100">
//                 <span
//                   className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
//                     product.stock > 0
//                       ? "text-emerald-700 bg-emerald-50"
//                       : "text-rose-700 bg-rose-50"
//                   }`}
//                 >
//                   {product.stock > 0 ? "In Stock" : "Out of Stock"}
//                 </span>

//                 {hasReviews ? (
//                   <>
//                     <span className="text-stone-300">|</span>
//                     <button
//                       type="button"
//                       onClick={() =>
//                         reviewsSectionRef.current?.scrollIntoView({ behavior: "smooth" })
//                       }
//                       className="inline-flex items-center gap-1.5 hover:opacity-80 transition"
//                     >
//                       <span className="text-sm font-extrabold text-stone-900">{avgRating}</span>
//                       {renderStarIcons(avgRating, "w-4 h-4")}
//                       <span className="text-xs sm:text-sm text-orange-600 font-semibold underline-offset-2 hover:underline">
//                         ({reviews.length} {reviews.length === 1 ? "review" : "reviews"})
//                       </span>
//                     </button>
//                   </>
//                 ) : (
//                   <>
//                     <span className="text-stone-300">|</span>
//                     <button
//                       type="button"
//                       onClick={() => {
//                         setReviewFormOpen(true);
//                         setTimeout(
//                           () => reviewsSectionRef.current?.scrollIntoView({ behavior: "smooth" }),
//                           100
//                         );
//                       }}
//                       className="text-xs font-semibold text-orange-600 hover:underline"
//                     >
//                       Be the first to review
//                     </button>
//                   </>
//                 )}
//               </div>

//               {/* DYNAMIC PRICE BLOCK */}
//               <div className="my-4 p-4 rounded-2xl bg-gradient-to-r from-[#FFF9F2] to-[#FFF6F6] border border-orange-100/80">
//                 <div className="flex items-baseline gap-2.5 flex-wrap">
//                   {discount > 0 && (
//                     <span className="text-2xl sm:text-3xl font-light text-rose-600">
//                       -{discount}%
//                     </span>
//                   )}
//                   <div className="flex items-start text-stone-900">
//                     <span className="text-sm font-bold mt-1">₹</span>
//                     <span className="text-3xl sm:text-4xl font-extrabold tracking-tight">
//                       {sellingPrice.toLocaleString("en-IN")}
//                     </span>
//                   </div>
//                   {mrp > sellingPrice && (
//                     <span className="text-xs font-bold text-emerald-700 bg-emerald-100/80 px-2.5 py-0.5 rounded-full ml-auto">
//                       Save ₹{(mrp - sellingPrice).toLocaleString("en-IN")}
//                     </span>
//                   )}
//                 </div>

//                 {mrp > sellingPrice && (
//                   <p className="text-xs sm:text-sm text-stone-500 mt-1">
//                     M.R.P.:{" "}
//                     <span className="line-through font-medium">
//                       ₹{mrp.toLocaleString("en-IN")}.00
//                     </span>
//                   </p>
//                 )}

//                 <p className="text-xs text-stone-600 mt-1 font-medium">
//                   Inclusive of all taxes •{" "}
//                   <span className="text-emerald-700 font-semibold">GST Invoice available</span>
//                 </p>
//               </div>

//               {/* SIZE SELECTOR */}
//               {allSizes.length > 0 && (
//                 <div className="py-3.5 border-b border-stone-100">
//                   <div className="flex items-center justify-between mb-2.5">
//                     <div className="flex items-center gap-2">
//                       <span className="text-xs sm:text-sm text-stone-500 font-medium">Size:</span>
//                       <span className="text-xs sm:text-sm font-extrabold text-stone-900">
//                         {selectedSize || "Select Size"}
//                       </span>
//                     </div>
//                     {showSizeError && (
//                       <span className="text-xs text-rose-600 font-bold">
//                         * Please select a size
//                       </span>
//                     )}
//                   </div>

//                   <div className="flex flex-wrap gap-2.5">
//                     {allSizes.map((size, sIdx) => {
//                       const variantObj = product.sizeVariants?.find((sv) => sv.label === size);
//                       const isSelected = selectedSize === size;
//                       const thumbUrl = resolveVariantImageUrl(product, variantObj, sIdx);

//                       return (
//                         <button
//                           key={size}
//                           type="button"
//                           onClick={() => handleSelectSize(size, sIdx)}
//                           className={`flex items-center gap-2.5 px-3 py-2 rounded-2xl border-2 text-left transition-all duration-200 ${
//                             isSelected
//                               ? "border-orange-500 bg-orange-50/90 shadow-sm scale-[1.02]"
//                               : "border-stone-200 bg-white hover:border-orange-300 hover:bg-orange-50/30"
//                           }`}
//                         >
//                           {thumbUrl && (
//                             <img
//                               src={thumbUrl}
//                               alt={`${product.name} ${size}`}
//                               loading="lazy"
//                               decoding="async"
//                               className="w-10 h-10 rounded-xl object-cover border border-stone-200 flex-shrink-0"
//                             />
//                           )}
//                           <div>
//                             <div
//                               className={`text-xs sm:text-sm font-extrabold ${
//                                 isSelected ? "text-orange-700" : "text-stone-900"
//                               }`}
//                             >
//                               {size}
//                             </div>
//                             <div className="text-[11px] font-bold text-stone-600">
//                               ₹
//                               {(variantObj
//                                 ? variantObj.sellingPrice
//                                 : sellingPrice
//                               ).toLocaleString("en-IN")}
//                             </div>
//                           </div>
//                         </button>
//                       );
//                     })}
//                   </div>
//                 </div>
//               )}

//               {/* COLOUR VARIANT SELECTOR */}
//               {product.colorVariants && product.colorVariants.length > 0 && (
//                 <div className="py-3.5 border-b border-stone-100">
//                   <div className="flex items-center gap-2 mb-2.5">
//                     <span className="text-xs sm:text-sm text-stone-500 font-medium">Colour:</span>
//                     <span className="text-xs sm:text-sm font-extrabold text-stone-900 uppercase">
//                       {selectedColor?.name || product.colorVariants[0].name}
//                     </span>
//                   </div>

//                   <div className="flex flex-wrap gap-2.5">
//                     {product.colorVariants.map((cv, cIdx) => {
//                       const isSelected = selectedColor?.name === cv.name;
//                       const cvDisc =
//                         cv.mrp > cv.sellingPrice
//                           ? Math.round(((cv.mrp - cv.sellingPrice) / cv.mrp) * 100)
//                           : 0;
//                       const thumbUrl = resolveVariantImageUrl(product, cv, cIdx);

//                       return (
//                         <button
//                           key={cIdx}
//                           type="button"
//                           onClick={() => handleSelectColor(cv, cIdx)}
//                           className={`p-2 rounded-2xl border-2 text-left min-w-[140px] transition-all duration-200 flex items-center gap-2.5 ${
//                             isSelected
//                               ? "border-orange-500 bg-orange-50/90 shadow-sm scale-[1.02]"
//                               : "border-stone-200 bg-white hover:border-orange-300"
//                           }`}
//                         >
//                           {thumbUrl && (
//                             <img
//                               src={thumbUrl}
//                               alt={`${product.name} ${cv.name}`}
//                               loading="lazy"
//                               decoding="async"
//                               className="w-10 h-10 rounded-xl object-cover border border-stone-200 flex-shrink-0"
//                             />
//                           )}
//                           <div className="min-w-0">
//                             <div className="flex items-center gap-1.5 mb-0.5">
//                               <span
//                                 className="w-3.5 h-3.5 rounded-full border border-black/20 flex-shrink-0"
//                                 style={{ backgroundColor: cv.colorCode || "#800000" }}
//                               />
//                               <span className="text-xs font-extrabold text-stone-800 truncate">
//                                 {cv.name}
//                               </span>
//                             </div>
//                             <div className="text-xs font-extrabold text-stone-900">
//                               ₹{cv.sellingPrice.toLocaleString("en-IN")}.00
//                             </div>
//                             {cv.mrp > cv.sellingPrice && (
//                               <div className="text-[10px] text-stone-400">
//                                 <span className="line-through">
//                                   ₹{cv.mrp.toLocaleString("en-IN")}
//                                 </span>{" "}
//                                 <span className="text-rose-600 font-bold">(-{cvDisc}%)</span>
//                               </div>
//                             )}
//                           </div>
//                         </button>
//                       );
//                     })}
//                   </div>
//                 </div>
//               )}

//               {/* TRUST GUARANTEES */}
//               <div className="py-4 border-b border-stone-100 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
//                 {trustHighlights.map((item, idx) => {
//                   const IconComponent = item.icon;
//                   return (
//                     <div
//                       key={idx}
//                       className="flex flex-col items-center text-center p-3 rounded-2xl bg-[#FFFBF5] border border-orange-100/80 transition-colors hover:border-orange-200"
//                     >
//                       <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-100 to-rose-100 text-orange-600 flex items-center justify-center mb-1.5 shadow-2xs">
//                         <IconComponent className="w-4 h-4 stroke-[2.2]" />
//                       </div>
//                       <span className="text-xs font-bold text-stone-800 leading-tight">
//                         {item.label}
//                       </span>
//                       <span className="text-[10px] font-medium text-stone-400 mt-0.5">
//                         {item.sub}
//                       </span>
//                     </div>
//                   );
//                 })}
//               </div>

//               {/* QUANTITY + CTA */}
//               <div className="py-4 border-b border-stone-100 space-y-3.5">
//                 <div className="flex items-center gap-4">
//                   <span className="text-sm font-bold text-stone-700">Quantity:</span>
//                   <div className="flex items-center border border-stone-300 rounded-full overflow-hidden bg-white">
//                     <button
//                       type="button"
//                       onClick={() => quantity > 1 && setQuantity(quantity - 1)}
//                       className="w-8 h-8 hover:bg-orange-50 text-base font-bold flex items-center justify-center"
//                     >
//                       −
//                     </button>
//                     <span className="w-10 text-center text-sm font-bold">{quantity}</span>
//                     <button
//                       type="button"
//                       onClick={() => {
//                         if (quantity < maxAvailable) setQuantity(quantity + 1);
//                         else toast.error(`Max ${maxAvailable} available`);
//                       }}
//                       className="w-8 h-8 hover:bg-orange-50 text-base font-bold flex items-center justify-center"
//                     >
//                       +
//                     </button>
//                   </div>
//                   <span className="text-xs font-medium text-stone-500">
//                     {maxAvailable} available
//                   </span>
//                 </div>

//                 <div className="flex flex-col sm:flex-row gap-3">
//                   <button
//                     type="button"
//                     onClick={handleAddToCart}
//                     disabled={product.stock === 0 || maxAvailable === 0}
//                     className={`flex-1 py-3 px-6 rounded-full font-extrabold text-sm transition shadow-sm ${
//                       product.stock > 0 && maxAvailable > 0
//                         ? "bg-stone-900 hover:bg-stone-800 text-white active:scale-98"
//                         : "bg-stone-200 text-stone-400 cursor-not-allowed"
//                     }`}
//                   >
//                     Add to Cart
//                   </button>
//                   <button
//                     type="button"
//                     onClick={handleBuyNow}
//                     disabled={product.stock === 0 || maxAvailable === 0}
//                     className={`flex-1 py-3 px-6 rounded-full font-extrabold text-sm transition shadow-sm ${
//                       product.stock > 0 && maxAvailable > 0
//                         ? "bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white active:scale-98"
//                         : "bg-stone-200 text-stone-400 cursor-not-allowed"
//                     }`}
//                   >
//                     Buy Now
//                   </button>
//                 </div>

//                 <div className="flex items-center gap-2 pt-1 max-w-md">
//                   <input
//                     type="text"
//                     placeholder="Enter 6-digit delivery pincode"
//                     value={pincode}
//                     onChange={(e) => setPincode(e.target.value)}
//                     maxLength={6}
//                     className="flex-1 px-4 py-2 bg-[#FFFBF5] border border-stone-200 rounded-full text-xs sm:text-sm outline-none focus:border-orange-400"
//                   />
//                   <button
//                     type="button"
//                     onClick={checkDelivery}
//                     className="bg-orange-50 text-orange-700 hover:bg-orange-100 px-4 py-2 rounded-full text-xs font-bold transition"
//                   >
//                     Check
//                   </button>
//                   {deliveryAvailable !== null && (
//                     <span
//                       className={`text-xs font-bold ${
//                         deliveryAvailable ? "text-emerald-600" : "text-rose-500"
//                       }`}
//                     >
//                       {deliveryAvailable ? "✓ Deliverable" : "✗ Unavailable"}
//                     </span>
//                   )}
//                 </div>
//               </div>

//               {/* ALL ADMIN-ADDED PRODUCT DETAILS & SPECIFICATIONS */}
//               {dynamicDetails.length > 0 && (
//                 <div className="py-4 border-b border-stone-100">
//                   <h3 className="text-base font-extrabold text-stone-900 mb-2.5">
//                     Product Details &amp; Specifications
//                   </h3>
//                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6 text-xs sm:text-sm">
//                     {dynamicDetails.map((item) => (
//                       <div
//                         key={item.label}
//                         className="flex justify-between items-start gap-3 py-1.5 border-b border-stone-100/70"
//                       >
//                         <span className="text-stone-500 font-medium flex-shrink-0">
//                           {item.label}
//                         </span>
//                         <span className="font-bold text-stone-800 text-right">{item.value}</span>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               )}

//               {/* ABOUT THIS ITEM */}
//               {product.aboutThisItem && product.aboutThisItem.length > 0 && (
//                 <div className="py-4 border-b border-stone-100">
//                   <h3 className="text-base font-extrabold text-stone-900 mb-2.5">
//                     About this item
//                   </h3>
//                   <ul className="space-y-2 text-xs sm:text-sm text-stone-700 list-disc pl-5 leading-relaxed">
//                     {(showAllHighlights
//                       ? product.aboutThisItem
//                       : product.aboutThisItem.slice(0, 3)
//                     ).map((item, idx) => (
//                       <li key={idx}>
//                         {item.heading && (
//                           <strong className="text-stone-900">{item.heading} : </strong>
//                         )}
//                         <span>{item.detail}</span>
//                       </li>
//                     ))}
//                   </ul>
//                   {product.aboutThisItem.length > 3 && (
//                     <button
//                       type="button"
//                       onClick={() => setShowAllHighlights(!showAllHighlights)}
//                       className="text-orange-600 hover:underline text-xs font-bold mt-2"
//                     >
//                       {showAllHighlights ? "‹ See less" : "› See more product details"}
//                     </button>
//                   )}
//                 </div>
//               )}

//               {/* PRODUCT DESCRIPTION */}
//               <div className="pt-4">
//                 <h3 className="text-base font-extrabold text-stone-900 mb-1.5">
//                   Product Description
//                 </h3>
//                 <p className="text-xs sm:text-sm text-stone-600 whitespace-pre-line leading-relaxed">
//                   {showFullDescription || (product.description?.length || 0) <= 220
//                     ? product.description
//                     : `${product.description.slice(0, 220)}...`}
//                 </p>
//                 {(product.description?.length || 0) > 220 && (
//                   <button
//                     type="button"
//                     onClick={() => setShowFullDescription(!showFullDescription)}
//                     className="text-orange-600 hover:underline text-xs font-bold mt-1"
//                   >
//                     {showFullDescription ? "Show Less" : "Read More"}
//                   </button>
//                 )}
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* CUSTOMER REVIEWS */}
//         <div
//           ref={reviewsSectionRef}
//           className="mt-10 bg-white rounded-3xl shadow-[0_12px_45px_-12px_rgba(28,25,23,0.08)] p-5 sm:p-8"
//         >
//           <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
//             <div>
//               <h2 className="text-xl sm:text-2xl font-extrabold text-stone-900 flex items-center gap-2.5">
//                 <span className="w-1.5 h-6 bg-gradient-to-b from-orange-500 to-rose-500 rounded-full" />
//                 <span>Customer Reviews</span>
//                 {hasReviews && (
//                   <span className="text-xs font-bold bg-orange-100 text-orange-700 px-2.5 py-0.5 rounded-full">
//                     {reviews.length}
//                   </span>
//                 )}
//               </h2>
//             </div>

//             <div className="flex items-center gap-2.5 self-start sm:self-auto">
//               {reviews.length > 1 && (
//                 <select
//                   value={sortReviews}
//                   onChange={(e) => setSortReviews(e.target.value as any)}
//                   className="px-3.5 py-2 rounded-full border border-stone-200 bg-[#FFFBF5] text-xs font-semibold text-stone-700 outline-none focus:border-orange-400"
//                 >
//                   <option value="newest">Most Recent</option>
//                   <option value="highest">Highest Rated</option>
//                   <option value="lowest">Lowest Rated</option>
//                 </select>
//               )}

//               <button
//                 type="button"
//                 onClick={() => setReviewFormOpen(!reviewFormOpen)}
//                 className="px-5 py-2.5 rounded-full bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white text-xs sm:text-sm font-bold shadow-sm transition"
//               >
//                 {reviewFormOpen ? "Close Form" : "Write a Review"}
//               </button>
//             </div>
//           </div>

//           {reviewFormOpen && (
//             <form
//               onSubmit={handleReviewSubmit}
//               className="mt-6 bg-[#FFFDF9] border border-orange-200/80 rounded-2xl p-5 space-y-4 shadow-xs"
//             >
//               <h3 className="text-base font-extrabold text-stone-900">Share Your Experience</h3>

//               <div>
//                 <label className="block text-xs font-bold text-stone-700 mb-1.5">
//                   Overall Rating *
//                 </label>
//                 <div className="flex items-center gap-1">
//                   {[1, 2, 3, 4, 5].map((star) => (
//                     <button
//                       key={star}
//                       type="button"
//                       onMouseEnter={() => setHoverRating(star)}
//                       onMouseLeave={() => setHoverRating(0)}
//                       onClick={() => setReviewRating(star)}
//                       className="p-1 transition-transform hover:scale-110"
//                     >
//                       <svg
//                         className={`w-7 h-7 ${
//                           star <= (hoverRating || reviewRating)
//                             ? "text-amber-400"
//                             : "text-stone-200"
//                         }`}
//                         fill="currentColor"
//                         viewBox="0 0 20 20"
//                       >
//                         <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
//                       </svg>
//                     </button>
//                   ))}
//                   <span className="ml-2 text-xs font-bold text-orange-600">
//                     {reviewRating} out of 5
//                   </span>
//                 </div>
//               </div>

//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//                 <div>
//                   <label className="block text-xs font-bold text-stone-700 mb-1">
//                     Your Name *
//                   </label>
//                   <input
//                     type="text"
//                     required
//                     value={reviewerName}
//                     onChange={(e) => setReviewerName(e.target.value)}
//                     placeholder="Enter your name"
//                     className="w-full px-3.5 py-2 bg-white border border-stone-200 rounded-xl text-sm outline-none focus:border-orange-400"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-xs font-bold text-stone-700 mb-1">
//                     Review Headline
//                   </label>
//                   <input
//                     type="text"
//                     value={reviewTitle}
//                     onChange={(e) => setReviewTitle(e.target.value)}
//                     placeholder="e.g. Premium fabric & great stitching!"
//                     className="w-full px-3.5 py-2 bg-white border border-stone-200 rounded-xl text-sm outline-none focus:border-orange-400"
//                   />
//                 </div>
//               </div>

//               <div>
//                 <label className="block text-xs font-bold text-stone-700 mb-1">
//                   Written Review *
//                 </label>
//                 <textarea
//                   required
//                   rows={3}
//                   value={reviewComment}
//                   onChange={(e) => setReviewComment(e.target.value)}
//                   placeholder="What did you like about the quality, size, or finish?"
//                   className="w-full px-3.5 py-2 bg-white border border-stone-200 rounded-xl text-sm outline-none focus:border-orange-400"
//                 />
//               </div>

//               <div className="flex items-center gap-3">
//                 <button
//                   type="submit"
//                   disabled={submittingReview}
//                   className="px-6 py-2.5 rounded-full bg-stone-900 hover:bg-stone-800 text-white text-xs sm:text-sm font-bold transition disabled:opacity-50"
//                 >
//                   {submittingReview ? "Publishing..." : "Submit Review"}
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => setReviewFormOpen(false)}
//                   className="px-4 py-2 text-xs font-semibold text-stone-500 hover:text-stone-800"
//                 >
//                   Cancel
//                 </button>
//               </div>
//             </form>
//           )}

//           {hasReviews && (
//             <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 mt-6 border-t border-stone-100">
//               <div className="lg:col-span-4 bg-[#FFFBF5] rounded-2xl p-5 border border-orange-100/70 self-start">
//                 <div className="flex items-center gap-3 mb-4">
//                   <div className="text-4xl font-extrabold text-stone-900">{avgRating}</div>
//                   <div>
//                     {renderStarIcons(avgRating, "w-5 h-5")}
//                     <p className="text-xs text-stone-500 font-medium mt-0.5">
//                       Based on {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
//                     </p>
//                   </div>
//                 </div>

//                 <div className="space-y-2">
//                   {starBreakdown.map(({ star, count, pct }) => {
//                     const isActiveFilter = filterStars === star;
//                     return (
//                       <button
//                         key={star}
//                         type="button"
//                         onClick={() => setFilterStars(isActiveFilter ? null : star)}
//                         className={`w-full flex items-center gap-2.5 text-xs py-1 px-1.5 rounded-lg transition ${
//                           isActiveFilter ? "bg-orange-100/80 font-bold" : "hover:bg-orange-50"
//                         }`}
//                       >
//                         <span className="w-10 text-left font-semibold text-stone-700">
//                           {star} star
//                         </span>
//                         <div className="flex-1 h-2 bg-stone-200/80 rounded-full overflow-hidden">
//                           <div
//                             className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all duration-300"
//                             style={{ width: `${pct}%` }}
//                           />
//                         </div>
//                         <span className="w-8 text-right text-stone-500 tabular-nums">{count}</span>
//                       </button>
//                     );
//                   })}
//                 </div>

//                 {filterStars && (
//                   <button
//                     type="button"
//                     onClick={() => setFilterStars(null)}
//                     className="mt-3 text-xs font-bold text-orange-600 hover:underline"
//                   >
//                     Clear {filterStars}-star filter
//                   </button>
//                 )}
//               </div>

//               <div className="lg:col-span-8 space-y-4">
//                 {displayedReviews.length === 0 ? (
//                   <div className="text-center py-8 px-4 rounded-2xl bg-[#FFFBF5]">
//                     <p className="text-sm font-bold text-stone-700">
//                       No {filterStars}-star reviews found.
//                     </p>
//                   </div>
//                 ) : (
//                   displayedReviews.map((rev, idx) => (
//                     <div
//                       key={rev._id || idx}
//                       className="p-4 sm:p-5 rounded-2xl bg-[#FFFDF9] border border-stone-100 space-y-2"
//                     >
//                       <div className="flex items-center justify-between gap-2">
//                         <div className="flex items-center gap-2.5">
//                           <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-rose-500 text-white text-xs font-extrabold flex items-center justify-center">
//                             {rev.userName.charAt(0).toUpperCase()}
//                           </div>
//                           <div>
//                             <div className="flex items-center gap-2">
//                               <span className="text-xs sm:text-sm font-bold text-stone-900">
//                                 {rev.userName}
//                               </span>
//                               {rev.verified && (
//                                 <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
//                                   Verified Buyer
//                                 </span>
//                               )}
//                             </div>
//                             <div className="flex items-center gap-2 mt-0.5">
//                               {renderStarIcons(rev.rating, "w-3.5 h-3.5")}
//                               {rev.title && (
//                                 <span className="text-xs font-extrabold text-stone-800">
//                                   {rev.title}
//                                 </span>
//                               )}
//                             </div>
//                           </div>
//                         </div>

//                         <span className="text-[11px] text-stone-400">
//                           {new Date(rev.createdAt).toLocaleDateString("en-IN", {
//                             day: "numeric",
//                             month: "short",
//                             year: "numeric",
//                           })}
//                         </span>
//                       </div>

//                       <p className="text-xs sm:text-sm text-stone-600 leading-relaxed pl-10">
//                         {rev.comment}
//                       </p>
//                     </div>
//                   ))
//                 )}
//               </div>
//             </div>
//           )}
//         </div>

//         {/* RELATED PRODUCTS */}
//         {relatedProducts.length > 0 && (
//           <div className="mt-12">
//             <h2 className="text-xl sm:text-2xl font-extrabold text-stone-900 mb-5 flex items-center gap-2.5">
//               <span className="w-1.5 h-6 bg-gradient-to-b from-orange-500 to-rose-500 rounded-full" />
//               <span>You May Also Like</span>
//             </h2>

//             <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
//               {relatedProducts.map((rp) => {
//                 const rPrice = rp.sellingPrice ?? rp.price ?? 0;
//                 const rMrp = rp.mrp ?? rPrice;
//                 const rDisc =
//                   rMrp > rPrice ? Math.round(((rMrp - rPrice) / rMrp) * 100) : 0;
//                 let img = FALLBACK_DETAIL_IMG;
//                 if (rp.media && rp.media.length > 0)
//                   img = getImageUrl(rp.media[0].thumbnail || rp.media[0].url || FALLBACK_DETAIL_IMG);
//                 else if (rp.images && rp.images.length > 0) img = getImageUrl(rp.images[0]);

//                 return (
//                   <div
//                     key={rp._id}
//                     className="group bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all overflow-hidden flex flex-col"
//                   >
//                     <Link
//                       to={`/product/${rp.slug || rp._id}`}
//                       className="block relative h-44 bg-gradient-to-b from-[#FFF9F2] to-[#FDF6EC] p-3"
//                     >
//                       <img
//                         src={img}
//                         alt={rp.name}
//                         loading="lazy"
//                         decoding="async"
//                         className="w-full h-full object-contain group-hover:scale-105 transition duration-300"
//                         onError={(e) => {
//                           const el = e.currentTarget as HTMLImageElement;
//                           el.onerror = null;
//                           el.src = FALLBACK_DETAIL_IMG;
//                         }}
//                       />
//                       {rDisc > 0 && (
//                         <span className="absolute top-2 left-2 bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
//                           -{rDisc}%
//                         </span>
//                       )}
//                     </Link>

//                     <div className="p-3.5 flex-1 flex flex-col justify-between">
//                       <Link to={`/product/${rp.slug || rp._id}`}>
//                         <h3 className="text-xs sm:text-sm font-bold text-stone-800 group-hover:text-orange-600 line-clamp-2">
//                           {rp.name}
//                         </h3>
//                       </Link>
//                       <div className="mt-2">
//                         <div className="flex items-baseline gap-1.5 mb-2">
//                           <span className="font-extrabold text-stone-900 text-sm">
//                             ₹{rPrice.toLocaleString("en-IN")}
//                           </span>
//                           {rMrp > rPrice && (
//                             <span className="text-[11px] text-stone-400 line-through">
//                               ₹{rMrp.toLocaleString("en-IN")}
//                             </span>
//                           )}
//                         </div>
//                         <button
//                           type="button"
//                           onClick={() => handleRelatedAddToCart(rp)}
//                           disabled={rp.stock <= 0}
//                           className="w-full py-1.5 rounded-full text-xs font-bold bg-orange-50 text-orange-600 hover:bg-orange-500 hover:text-white transition"
//                         >
//                           Add to Cart
//                         </button>
//                       </div>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>
//         )}
//       </div>

//       <style>{`
//         .no-scrollbar::-webkit-scrollbar {
//           display: none;
//         }
//         .no-scrollbar {
//           -ms-overflow-style: none;
//           scrollbar-width: none;
//         }
//         @keyframes fadeImg {
//           from { opacity: 0.35; transform: scale(0.98); }
//           to { opacity: 1; transform: scale(1); }
//         }
//         .animate-fadeImg {
//           animation: fadeImg 0.25s ease-out forwards;
//         }
//       `}</style>
//     </div>
//   );
// }


















import { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import apiClient, { BASE_URL } from "../api/apiClient";
import toast from "react-hot-toast";
import { FiRotateCcw, FiTruck, FiCreditCard, FiShield } from "react-icons/fi";

interface Category {
  _id: string;
  name: string;
  slug: string;
}

interface VariantColor {
  name: string;
  colorCode?: string;
}

interface SizeVariant {
  label: string;
  sellingPrice: number;
  mrp: number;
  stock?: number;
  image?: string;
  mediaIndex?: number;
  mediaIndices?: number[];
  colors?: VariantColor[];
}

interface ColorVariant {
  name: string;
  colorCode?: string;
  image?: string;
  mediaIndex?: number;
  sellingPrice?: number;
  mrp?: number;
  stock?: number;
}

interface HighlightItem {
  heading?: string;
  detail: string;
}

interface ReviewItem {
  _id?: string;
  userName: string;
  rating: number;
  title?: string;
  comment: string;
  createdAt: string;
  verified?: boolean;
}

interface Product {
  _id: string;
  name: string;
  slug?: string;
  brand?: string;
  model?: string;
  sku?: string;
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
  category: Category | string;
  stock: number;
  description: string;
  isActive: boolean;
  isFeatured?: boolean;
  sizes?: string[];
  sizeVariants?: SizeVariant[];
  colorVariants?: ColorVariant[];
  aboutThisItem?: HighlightItem[];
  reviews?: ReviewItem[];
  returnPolicy?: string;
  deliveryInfo?: string;
  rating?: number;
  numReviews?: number;
  subcategory?: string;
  specifications?: Record<string, any>;
  [key: string]: any;
  createdAt: string;
}

interface CartItemType {
  productId: string;
  quantity: number;
}

const FALLBACK_DETAIL_IMG =
  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='450'%3E%3Crect width='100%25' height='100%25' fill='%23FFF7ED'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23EA580C' font-family='sans-serif' font-size='20' font-weight='bold'%3EKalashree Homz%3C/text%3E%3C/svg%3E";

const IGNORED_META_KEYS = new Set([
  "_id",
  "__v",
  "name",
  "slug",
  "price",
  "sellingPrice",
  "mrp",
  "originalPrice",
  "images",
  "media",
  "category",
  "stock",
  "description",
  "isActive",
  "isFeatured",
  "sizes",
  "sizeVariants",
  "colorVariants",
  "aboutThisItem",
  "reviews",
  "rating",
  "numReviews",
  "specifications",
  "createdAt",
  "updatedAt",
  "returnPolicy",
  "deliveryInfo",
]);

const LABEL_OVERRIDES: Record<string, string> = {
  packContents: "Package Contents",
  careInstructions: "Care Instructions",
  threadCount: "Thread Count",
  gsm: "GSM",
  countryOfOrigin: "Country of Origin",
  sku: "SKU",
};

function humanizeKey(key: string): string {
  if (LABEL_OVERRIDES[key]) return LABEL_OVERRIDES[key];
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .trim();
}

function formatDetailValue(val: unknown): string {
  if (val === null || val === undefined) return "";
  if (typeof val === "boolean") return val ? "Yes" : "No";
  if (typeof val === "number") return Number.isFinite(val) ? String(val) : "";
  if (typeof val === "string") return val.trim();
  if (Array.isArray(val)) {
    return val
      .map((item) => {
        if (typeof item === "string" || typeof item === "number") return String(item).trim();
        if (item && typeof item === "object") {
          return item.heading && item.detail
            ? `${item.heading}: ${item.detail}`
            : Object.values(item).filter(Boolean).join(" - ");
        }
        return "";
      })
      .filter(Boolean)
      .join(", ");
  }
  if (typeof val === "object") {
    return Object.entries(val)
      .filter(([, v]) => v !== null && v !== undefined && String(v).trim() !== "")
      .map(([k, v]) => `${humanizeKey(k)}: ${formatDetailValue(v)}`)
      .join(" | ");
  }
  return String(val).trim();
}

function extractProductFromResponse(payload: any): Product | null {
  if (!payload || typeof payload !== "object") return null;
  const candidate =
    payload.product && typeof payload.product === "object"
      ? payload.product
      : payload.data && typeof payload.data === "object" && !Array.isArray(payload.data)
        ? payload.data
        : payload;

  if (candidate && (candidate._id || candidate.name)) {
    return {
      ...candidate,
      images: Array.isArray(candidate.images) ? candidate.images : [],
      stock: typeof candidate.stock === "number" ? candidate.stock : 10,
      description: candidate.description || "",
      isActive: candidate.isActive !== false,
      createdAt: candidate.createdAt || new Date().toISOString(),
    } as Product;
  }
  return null;
}

function extractProductsList(payload: any): Product[] {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.products)) return payload.products;
  if (Array.isArray(payload.data)) return payload.data;
  if (payload.data && Array.isArray(payload.data.products)) return payload.data.products;
  return [];
}

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addToCart, cartItems } = useCart();
  const auth = useAuth?.();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [overrideImage, setOverrideImage] = useState<string | null>(null);
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const autoPlayRef = useRef<number | null>(null);
  const resumeTimeoutRef = useRef<number | null>(null);

  const [quantity, setQuantity] = useState(1);
  const [showAllHighlights, setShowAllHighlights] = useState(true);
  const [showFullDescription, setShowFullDescription] = useState(false);

  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<VariantColor | null>(null);
  const [showSizeError, setShowSizeError] = useState(false);

  const [isWishlisted, setIsWishlisted] = useState(false);
  const [pincode, setPincode] = useState("");
  const [deliveryAvailable, setDeliveryAvailable] = useState<boolean | null>(null);

  const [zoomPos, setZoomPos] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [avgRating, setAvgRating] = useState<number>(0);
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [reviewerName, setReviewerName] = useState<string>("");
  const [reviewTitle, setReviewTitle] = useState<string>("");
  const [reviewComment, setReviewComment] = useState<string>("");
  const [filterStars, setFilterStars] = useState<number | null>(null);
  const [sortReviews, setSortReviews] = useState<"newest" | "highest" | "lowest">("newest");

  const reviewsSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loggedInName = auth?.user?.fullName || auth?.user?.name || "";
    if (loggedInName && !reviewerName) {
      setReviewerName(loggedInName);
    }
  }, [auth?.user]);

  const getImageUrl = (path: string) => {
    const trimmed = (path || "").trim();
    if (!trimmed) return FALLBACK_DETAIL_IMG;
    if (
      trimmed.startsWith("http://") ||
      trimmed.startsWith("https://") ||
      trimmed.startsWith("data:")
    ) {
      return encodeURI(trimmed);
    }
    const cleanBase = (BASE_URL || "").replace(/\/$/, "");
    if (trimmed.startsWith("/uploads/")) return encodeURI(`${cleanBase}${trimmed}`);
    if (trimmed.startsWith("uploads/")) return encodeURI(`${cleanBase}/${trimmed}`);
    return encodeURI(`${cleanBase}/uploads/${trimmed.replace(/^\/+/, "")}`);
  };

  const getAllMediaItems = (prod: Product | null) => {
    if (!prod) return [];
    if (prod.media && prod.media.length > 0) {
      return prod.media.map((item) => ({
        ...item,
        url: item.url ? getImageUrl(item.url) : "",
        thumbnail: item.thumbnail
          ? getImageUrl(item.thumbnail)
          : item.url
            ? getImageUrl(item.url)
            : "",
      }));
    }
    if (prod.images && prod.images.length > 0) {
      return prod.images.map((img) => ({
        type: "image" as const,
        url: getImageUrl(img),
        thumbnail: getImageUrl(img),
      }));
    }
    return [];
  };

  const resolveVariantThumbUrl = (
    prod: Product,
    variant: SizeVariant | undefined | null,
    fallbackIndex: number = -1
  ): string => {
    const items = getAllMediaItems(prod);
    if (!variant && fallbackIndex < 0) return "";

    if (variant) {
      if (Array.isArray(variant.mediaIndices) && variant.mediaIndices.length > 0) {
        const firstIdx = variant.mediaIndices[0];
        if (items[firstIdx]) return items[firstIdx].thumbnail || items[firstIdx].url;
      }
      if (
        typeof variant.mediaIndex === "number" &&
        variant.mediaIndex >= 0 &&
        items[variant.mediaIndex]
      ) {
        return items[variant.mediaIndex].thumbnail || items[variant.mediaIndex].url;
      }
      if (variant.image) {
        return getImageUrl(variant.image);
      }
    }

    if (fallbackIndex >= 0 && items[fallbackIndex]) {
      return items[fallbackIndex].thumbnail || items[fallbackIndex].url;
    }

    return "";
  };

  const fetchLiveReviews = async (productId: string, initialProd?: Product) => {
    try {
      const res = await apiClient.get(`/products/${productId}/reviews`);
      if (res.data?.success) {
        const list: ReviewItem[] = Array.isArray(res.data.reviews) ? res.data.reviews : [];
        setReviews(list);
        if (list.length > 0) {
          const computed = Number(
            (list.reduce((s, r) => s + Number(r.rating || 0), 0) / list.length).toFixed(1)
          );
          setAvgRating(res.data.rating || computed);
        } else {
          setAvgRating(0);
        }
        return;
      }
    } catch {
      // Fallback to product's own reviews array
    }

    const realList = Array.isArray(initialProd?.reviews) ? initialProd!.reviews : [];
    setReviews(realList);
    if (realList.length > 0) {
      setAvgRating(
        Number(
          (realList.reduce((s, r) => s + Number(r.rating || 0), 0) / realList.length).toFixed(1)
        )
      );
    } else {
      setAvgRating(0);
    }
  };

  useEffect(() => {
    if (slug) {
      fetchProductDetails(slug);
    } else {
      setError("Product not found");
      setLoading(false);
    }
  }, [slug]);

  const fetchProductDetails = async (targetSlug: string) => {
    try {
      setLoading(true);
      setError(null);

      let foundProduct: Product | null = null;
      let productsArray: Product[] = [];

      try {
        const singleRes = await apiClient.get(`/products/${encodeURIComponent(targetSlug)}`);
        foundProduct = extractProductFromResponse(singleRes.data);
      } catch {
        // Fallback to list lookup below
      }

      try {
        const listRes = await apiClient.get("/products");
        productsArray = extractProductsList(listRes.data);
      } catch {
        // Ignore if list request fails
      }

      const activeProducts = productsArray.filter((p) => p && p.isActive !== false);

      if (!foundProduct && activeProducts.length > 0) {
        const normalizedSlug = targetSlug.toLowerCase();
        foundProduct =
          activeProducts.find((p) => p?.slug?.toLowerCase() === normalizedSlug) ||
          activeProducts.find((p) => p?._id?.toLowerCase() === normalizedSlug) ||
          null;
      }

      if (foundProduct) {
        setProduct(foundProduct);
        setCurrentIndex(0);
        setOverrideImage(null);
        await fetchLiveReviews(foundProduct._id, foundProduct);

        if (foundProduct.sizeVariants && foundProduct.sizeVariants.length > 0) {
          const firstSize = foundProduct.sizeVariants[0];
          setSelectedSize(firstSize.label);
          if (firstSize.colors && firstSize.colors.length > 0) {
            setSelectedColor(firstSize.colors[0]);
          } else if (foundProduct.colorVariants && foundProduct.colorVariants.length > 0) {
            setSelectedColor(foundProduct.colorVariants[0]);
          } else {
            setSelectedColor(null);
          }
        } else if (foundProduct.sizes && foundProduct.sizes.length > 0) {
          setSelectedSize(foundProduct.sizes[0]);
          setSelectedColor(
            foundProduct.colorVariants && foundProduct.colorVariants.length > 0
              ? foundProduct.colorVariants[0]
              : null
          );
        } else {
          setSelectedSize("");
          setSelectedColor(
            foundProduct.colorVariants && foundProduct.colorVariants.length > 0
              ? foundProduct.colorVariants[0]
              : null
          );
        }

        const catId =
          typeof foundProduct.category === "object"
            ? foundProduct.category?._id
            : foundProduct.category;
        let related = catId
          ? activeProducts.filter((p) => {
              const pCat = typeof p.category === "object" ? p.category?._id : p.category;
              return pCat === catId && p._id !== foundProduct!._id;
            })
          : [];
        if (related.length === 0) {
          related = activeProducts.filter((p) => p._id !== foundProduct!._id).slice(0, 4);
        }
        setRelatedProducts(related.slice(0, 4));
      } else {
        setError(`Product "${targetSlug}" not found.`);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load product details.");
    } finally {
      setLoading(false);
    }
  };

  // Active Size Variant & its gallery media + colors
  const activeSizeVariant = product?.sizeVariants?.find((sv) => sv.label === selectedSize) || null;
  const allMediaItems = getAllMediaItems(product);

  // If the selected size has multiple selected photos, show those photos in the gallery
  const mediaItems = (() => {
    if (
      activeSizeVariant &&
      Array.isArray(activeSizeVariant.mediaIndices) &&
      activeSizeVariant.mediaIndices.length > 0
    ) {
      const filtered = activeSizeVariant.mediaIndices
        .map((i) => allMediaItems[i])
        .filter(Boolean);
      if (filtered.length > 0) return filtered;
    }
    if (
      activeSizeVariant &&
      typeof activeSizeVariant.mediaIndex === "number" &&
      activeSizeVariant.mediaIndex >= 0 &&
      allMediaItems[activeSizeVariant.mediaIndex]
    ) {
      return [
        allMediaItems[activeSizeVariant.mediaIndex],
        ...allMediaItems.filter((_, idx) => idx !== activeSizeVariant.mediaIndex),
      ];
    }
    return allMediaItems;
  })();

  // Colours available for the currently selected size (fallback to legacy product.colorVariants)
  const activeColors: VariantColor[] =
    activeSizeVariant && activeSizeVariant.colors && activeSizeVariant.colors.length > 0
      ? activeSizeVariant.colors
      : product?.colorVariants || [];

  const handleSelectSize = (sizeLabel: string) => {
    setSelectedSize(sizeLabel);
    setShowSizeError(false);
    setOverrideImage(null);
    setCurrentIndex(0);
    setIsAutoPlay(false);

    const matchedSizeVar = product?.sizeVariants?.find((sv) => sv.label === sizeLabel);
    if (matchedSizeVar?.colors && matchedSizeVar.colors.length > 0) {
      setSelectedColor(matchedSizeVar.colors[0]);
    } else if (product?.colorVariants && product.colorVariants.length > 0) {
      setSelectedColor(product.colorVariants[0]);
    } else {
      setSelectedColor(null);
    }
  };

  const getActivePricing = () => {
    if (!product) return { sellingPrice: 0, mrp: 0, discount: 0 };

    let activeSelling = product.sellingPrice ?? product.price ?? 0;
    let activeMrp = product.mrp ?? activeSelling;

    if (activeSizeVariant) {
      activeSelling = activeSizeVariant.sellingPrice;
      activeMrp = activeSizeVariant.mrp;
    }

    const discount =
      activeMrp > activeSelling ? Math.round(((activeMrp - activeSelling) / activeMrp) * 100) : 0;

    return { sellingPrice: activeSelling, mrp: activeMrp, discount };
  };

  useEffect(() => {
    if (!product) return;

    const brandName = product.brand || "Kalashree Homz";
    const catName =
      typeof product.category === "object" ? product.category.name : "Home Linens";
    const { sellingPrice: activeSelling } = getActivePricing();

    const pageTitle = `Buy ${product.name} Online | ${brandName}`;
    const cleanDesc = (product.description || `${product.name} by ${brandName} — ${catName}`)
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 158);
    const canonicalUrl = `https://www.kalashreehomz.co/product/${product.slug || product._id}`;
    const primaryImage =
      overrideImage ||
      mediaItems[0]?.url ||
      "https://www.kalashreehomz.co/og-image.png";

    document.title = pageTitle;

    const upsertMeta = (attr: "name" | "property", key: string, content: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    upsertMeta("name", "description", cleanDesc);
    upsertMeta("property", "og:type", "product");
    upsertMeta("property", "og:title", pageTitle);
    upsertMeta("property", "og:description", cleanDesc);
    upsertMeta("property", "og:url", canonicalUrl);
    upsertMeta("property", "og:image", primaryImage);
    upsertMeta("name", "twitter:title", pageTitle);
    upsertMeta("name", "twitter:description", cleanDesc);
    upsertMeta("name", "twitter:image", primaryImage);

    let canonicalEl = document.querySelector('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement("link");
      canonicalEl.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute("href", canonicalUrl);

    const scriptId = "kalashree-product-jsonld";
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement("script");
      scriptEl.id = scriptId;
      scriptEl.type = "application/ld+json";
      document.head.appendChild(scriptEl);
    }

    const productSchema: Record<string, any> = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      image: [primaryImage],
      description: cleanDesc,
      sku: product.sku || product._id,
      brand: { "@type": "Brand", name: brandName },
      category: catName,
      offers: {
        "@type": "Offer",
        url: canonicalUrl,
        priceCurrency: "INR",
        price: Number(activeSelling || 0).toFixed(2),
        availability:
          product.stock > 0
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
        seller: { "@type": "Organization", name: "Kalashree Homz" },
      },
    };

    if (reviews.length > 0 && avgRating > 0) {
      productSchema.aggregateRating = {
        "@type": "AggregateRating",
        ratingValue: avgRating,
        reviewCount: reviews.length,
      };
    }

    const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://www.kalashreehomz.co/" },
        {
          "@type": "ListItem",
          position: 2,
          name: catName,
          item: "https://www.kalashreehomz.co/products",
        },
        { "@type": "ListItem", position: 3, name: product.name, item: canonicalUrl },
      ],
    };

    scriptEl.textContent = JSON.stringify([productSchema, breadcrumbSchema]);

    return () => {
      const existing = document.getElementById(scriptId);
      if (existing) existing.remove();
    };
  }, [product, selectedSize, selectedColor, overrideImage, reviews.length, avgRating]);

  const safeIndex = currentIndex < mediaItems.length ? currentIndex : 0;
  const selectedMedia = mediaItems[safeIndex] || null;
  const isVideo = !overrideImage && selectedMedia?.type === "video";

  useEffect(() => {
    if (isAutoPlay && !overrideImage && mediaItems.length > 1 && !isVideo) {
      autoPlayRef.current = window.setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % mediaItems.length);
      }, 4500);
    }
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [isAutoPlay, overrideImage, mediaItems.length, isVideo, currentIndex]);

  const goToPrev = () => {
    setOverrideImage(null);
    setCurrentIndex((prev) => (prev - 1 + mediaItems.length) % mediaItems.length);
    setIsAutoPlay(false);
  };

  const goToNext = () => {
    setOverrideImage(null);
    setCurrentIndex((prev) => (prev + 1) % mediaItems.length);
    setIsAutoPlay(false);
  };

  const handleThumbnailClick = (index: number) => {
    setOverrideImage(null);
    setCurrentIndex(index);
    setIsAutoPlay(false);
    if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current);
    resumeTimeoutRef.current = window.setTimeout(() => setIsAutoPlay(true), 7000);
  };

  const handleMouseMoveZoom = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x, y, active: true });
  };

  const allSizes =
    product?.sizeVariants && product.sizeVariants.length > 0
      ? product.sizeVariants.map((sv) => sv.label)
      : product?.sizes || [];

  const handleAddToCart = () => {
    if (!product) return toast.error("Product not found");
    if (product.stock === 0) return toast.error("Out of stock!");
    if (allSizes.length > 0 && !selectedSize) {
      setShowSizeError(true);
      return;
    }
    setShowSizeError(false);

    const { sellingPrice } = getActivePricing();
    const variantLabel = [selectedSize, selectedColor?.name].filter(Boolean).join(" / ");
    const activeImg = overrideImage || selectedMedia?.url || product.images?.[0] || "";

    const productForCart = {
      _id: product._id,
      id: product._id,
      name: variantLabel ? `${product.name} (${variantLabel})` : product.name,
      price: sellingPrice,
      images: activeImg ? [activeImg, ...(product.images || [])] : product.images || [],
      category: typeof product.category === "object" ? product.category.name : product.category,
      stock: product.stock,
      description: product.description,
      isActive: product.isActive,
      slug: product.slug || product._id,
      selectedSize: variantLabel || selectedSize,
    };

    addToCart(productForCart, quantity, variantLabel || selectedSize);
    toast.success(`Added ${quantity} × ${product.name} to cart!`, { position: "top-center" });
    setQuantity(1);
  };

  const handleBuyNow = () => {
    if (!product) return;
    if (product.stock === 0) return toast.error("Out of stock!");
    if (allSizes.length > 0 && !selectedSize) {
      setShowSizeError(true);
      return;
    }
    handleAddToCart();
    setTimeout(() => navigate("/cart"), 350);
  };

  const handleRelatedAddToCart = (p: Product) => {
    if (p.stock === 0) return toast.error("Out of stock!");
    addToCart(
      {
        _id: p._id,
        id: p._id,
        name: p.name,
        price: p.sellingPrice ?? p.price ?? 0,
        images: p.images || [],
        category: typeof p.category === "object" ? p.category.name : p.category,
        stock: p.stock,
        description: p.description,
        isActive: p.isActive,
        slug: p.slug || p._id,
      },
      1,
      undefined
    );
    toast.success(`${p.name} added to cart!`, { position: "top-center" });
  };

  const toggleWishlist = () => {
    setIsWishlisted(!isWishlisted);
    toast.success(isWishlisted ? "Removed from wishlist" : "Saved to wishlist", {
      position: "top-center",
    });
  };

  const checkDelivery = () => {
    if (pincode.length === 6) {
      setDeliveryAvailable(true);
      toast.success("Delivery available to this pincode!", { position: "top-center" });
    } else {
      setDeliveryAvailable(false);
      toast.error("Please enter a valid 6-digit pincode", { position: "top-center" });
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    if (!reviewerName.trim()) return toast.error("Please enter your name");
    if (!reviewComment.trim()) return toast.error("Please write your review");

    setSubmittingReview(true);
    try {
      const response = await apiClient.post(`/products/${product._id}/reviews`, {
        userName: reviewerName.trim(),
        rating: reviewRating,
        title: reviewTitle.trim(),
        comment: reviewComment.trim(),
        verified: Boolean(auth?.isAuthenticated),
      });

      if (response.data?.success) {
        const updatedList: ReviewItem[] = response.data.reviews || [];
        setReviews(updatedList);
        const computedAvg =
          updatedList.length > 0
            ? Number(
                (
                  updatedList.reduce((s, r) => s + Number(r.rating || 0), 0) /
                  updatedList.length
                ).toFixed(1)
              )
            : reviewRating;
        setAvgRating(response.data.rating || computedAvg);
        setReviewTitle("");
        setReviewComment("");
        setReviewRating(5);
        setReviewFormOpen(false);
        toast.success("Review published!", { position: "top-center" });
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to submit review. Please try again.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const hasReviews = reviews.length > 0;

  const starBreakdown = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => Math.round(r.rating) === star).length;
    const pct = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
    return { star, count, pct };
  });

  const displayedReviews = (() => {
    const filtered = filterStars
      ? reviews.filter((r) => Math.round(r.rating) === filterStars)
      : [...reviews];
    if (sortReviews === "highest") {
      filtered.sort((a, b) => b.rating - a.rating);
    } else if (sortReviews === "lowest") {
      filtered.sort((a, b) => a.rating - b.rating);
    }
    return filtered;
  })();

  const renderStarIcons = (score: number, sizeClass = "w-4 h-4") => (
    <div className="inline-flex items-center gap-0.5 text-amber-400">
      {[1, 2, 3, 4, 5].map((n) => (
        <svg
          key={n}
          className={`${sizeClass} ${n <= Math.round(score) ? "text-amber-400" : "text-stone-200"}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFFBF5]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-14 w-14 border-4 border-orange-500 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-stone-600 font-medium">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFFBF5]">
        <div className="text-center max-w-lg mx-auto p-8 bg-white rounded-3xl shadow-md">
          <h1 className="text-2xl font-bold text-stone-800 mb-2">Product Not Found</h1>
          <p className="text-stone-500 mb-5">{error || "We couldn't find this item."}</p>
          <Link
            to="/products"
            className="bg-gradient-to-r from-orange-500 to-rose-500 text-white font-bold px-6 py-2.5 rounded-full inline-block"
          >
            Browse Collection
          </Link>
        </div>
      </div>
    );
  }

  const { sellingPrice, mrp, discount } = getActivePricing();
  const categoryName =
    typeof product.category === "object" ? product.category.name : "Home Decor";
  const currentCartQty =
    (cartItems as CartItemType[]).find((item) => String(item.productId) === String(product._id))
      ?.quantity || 0;
  const maxAvailable = Math.max(0, product.stock - currentCartQty);
  const mainDisplayImage = overrideImage || selectedMedia?.url || "";

  const dynamicDetails: { label: string; value: string }[] = [];
  const seenNormalizedLabels = new Set<string>();

  const addDetailEntry = (rawKey: string, rawValue: unknown) => {
    const label = humanizeKey(rawKey);
    const norm = label.toLowerCase();
    if (!label || seenNormalizedLabels.has(norm)) return;
    const formatted = formatDetailValue(rawValue);
    if (!formatted) return;
    seenNormalizedLabels.add(norm);
    dynamicDetails.push({ label, value: formatted });
  };

  if (product.specifications && typeof product.specifications === "object") {
    for (const [k, v] of Object.entries(product.specifications)) {
      addDetailEntry(k, v);
    }
  }

  for (const [k, v] of Object.entries(product)) {
    if (IGNORED_META_KEYS.has(k)) continue;
    addDetailEntry(k, v);
  }

  const returnLabel =
    product.returnPolicy && product.returnPolicy !== "10 days Returnable"
      ? product.returnPolicy
      : "7 Days Returnable";

  const trustHighlights = [
    { icon: FiRotateCcw, label: returnLabel, sub: "Easy exchange" },
    { icon: FiTruck, label: product.deliveryInfo || "Free Delivery", sub: "Pan-India shipping" },
    { icon: FiCreditCard, label: "Pay on Delivery", sub: "Cash & UPI" },
    { icon: FiShield, label: "Secure Transaction", sub: "100% protected" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFFBF5] via-[#FFF7ED]/50 to-[#FFFBF5] font-sans">
      <div className="h-24 md:h-28"></div>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6">
        <nav className="text-xs sm:text-sm text-stone-500 mb-5 flex items-center flex-wrap gap-1.5">
          <Link to="/" className="hover:text-orange-600 transition font-medium">
            Home
          </Link>
          <span>›</span>
          <Link to="/products" className="hover:text-orange-600 transition font-medium">
            {categoryName}
          </Link>
          <span>›</span>
          <span className="text-stone-800 font-semibold line-clamp-1">{product.name}</span>
        </nav>

        <div className="bg-white rounded-3xl shadow-[0_12px_45px_-12px_rgba(28,25,23,0.09)] p-4 sm:p-6 lg:p-9">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            {/* LEFT COLUMN: GALLERY */}
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-28 flex flex-col-reverse sm:flex-row gap-3">
                {mediaItems.length > 1 && (
                  <div className="flex sm:flex-col gap-2 overflow-x-auto sm:overflow-y-auto sm:max-h-[470px] no-scrollbar py-1">
                    {mediaItems.map((item, idx) => {
                      const isActiveThumb = !overrideImage && safeIndex === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleThumbnailClick(idx)}
                          className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all duration-200 ${
                            isActiveThumb
                              ? "border-orange-500 ring-2 ring-orange-400/40 scale-105 shadow-sm"
                              : "border-stone-200 hover:border-orange-300 opacity-75 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={item.thumbnail || item.url}
                            alt={`${product.name} view ${idx + 1}`}
                            width={64}
                            height={64}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const img = e.currentTarget as HTMLImageElement;
                              img.onerror = null;
                              img.src = FALLBACK_DETAIL_IMG;
                            }}
                          />
                        </button>
                      );
                    })}
                  </div>
                )}

                <div
                  onMouseMove={handleMouseMoveZoom}
                  onMouseLeave={() => setZoomPos((prev) => ({ ...prev, active: false }))}
                  className="relative flex-1 bg-gradient-to-b from-[#FFF9F2] to-[#FDF6EC] rounded-2xl overflow-hidden flex items-center justify-center min-h-[340px] sm:min-h-[460px] p-4 group cursor-zoom-in"
                >
                  {(selectedSize || selectedColor) && (
                    <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 bg-white/95 backdrop-blur-md text-stone-900 text-[11px] font-extrabold px-3 py-1 rounded-full shadow-xs">
                      {selectedSize && <span>Size: {selectedSize}</span>}
                      {selectedSize && selectedColor && <span className="text-stone-300">•</span>}
                      {selectedColor && (
                        <span className="inline-flex items-center gap-1">
                          {selectedColor.colorCode && (
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-black/20"
                              style={{ backgroundColor: selectedColor.colorCode }}
                            />
                          )}
                          {selectedColor.name}
                        </span>
                      )}
                    </div>
                  )}

                  {discount > 0 && (
                    <span className="absolute top-3 right-3 z-10 bg-gradient-to-r from-rose-500 to-orange-500 text-white text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-xs">
                      {discount}% OFF
                    </span>
                  )}

                  {isVideo && selectedMedia ? (
                    <video
                      src={selectedMedia.url}
                      controls
                      autoPlay
                      poster={selectedMedia.thumbnail || ""}
                      className="w-full h-auto max-h-[450px] object-contain rounded-xl cursor-default"
                    />
                  ) : mainDisplayImage ? (
                    <img
                      key={mainDisplayImage}
                      src={mainDisplayImage}
                      alt={product.name}
                      width={500}
                      height={450}
                      decoding="async"
                      style={
                        zoomPos.active
                          ? {
                              transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                              transform: "scale(1.65)",
                            }
                          : undefined
                      }
                      className="w-full h-auto max-h-[450px] object-contain select-none transition-transform duration-150 ease-out animate-fadeImg"
                      draggable={false}
                      onError={(e) => {
                        const img = e.currentTarget as HTMLImageElement;
                        img.onerror = null;
                        img.src = FALLBACK_DETAIL_IMG;
                      }}
                    />
                  ) : (
                    <p className="text-stone-400 text-sm">No media available</p>
                  )}

                  {mediaItems.length > 1 && !isVideo && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          goToPrev();
                        }}
                        aria-label="Previous image"
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-orange-500 hover:text-white text-stone-700 w-9 h-9 rounded-full shadow-md flex items-center justify-center transition opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        ‹
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          goToNext();
                        }}
                        aria-label="Next image"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-orange-500 hover:text-white text-stone-700 w-9 h-9 rounded-full shadow-md flex items-center justify-center transition opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        ›
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: PRODUCT DETAILS */}
            <div className="lg:col-span-7 flex flex-col">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-orange-700 tracking-[0.14em] uppercase bg-orange-50 px-3 py-1 rounded-full">
                  {product.brand || "KALASHREE HOMZ"}
                </span>

                <button
                  type="button"
                  onClick={toggleWishlist}
                  aria-label="Wishlist"
                  className={`p-2 rounded-full transition-all ${
                    isWishlisted
                      ? "bg-rose-50 text-rose-500"
                      : "bg-stone-100/80 text-stone-400 hover:text-rose-500 hover:bg-rose-50"
                  }`}
                >
                  <svg
                    className={`w-5 h-5 ${isWishlisted ? "fill-current" : "fill-none"}`}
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
              </div>

              <h1 className="text-xl sm:text-2xl lg:text-[26px] font-bold text-stone-900 leading-snug mt-2">
                {product.name}
              </h1>

              <div className="flex items-center flex-wrap gap-2.5 mt-2.5 pb-3.5 border-b border-stone-100">
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                    product.stock > 0
                      ? "text-emerald-700 bg-emerald-50"
                      : "text-rose-700 bg-rose-50"
                  }`}
                >
                  {product.stock > 0 ? "In Stock" : "Out of Stock"}
                </span>

                {hasReviews ? (
                  <>
                    <span className="text-stone-300">|</span>
                    <button
                      type="button"
                      onClick={() =>
                        reviewsSectionRef.current?.scrollIntoView({ behavior: "smooth" })
                      }
                      className="inline-flex items-center gap-1.5 hover:opacity-80 transition"
                    >
                      <span className="text-sm font-extrabold text-stone-900">{avgRating}</span>
                      {renderStarIcons(avgRating, "w-4 h-4")}
                      <span className="text-xs sm:text-sm text-orange-600 font-semibold underline-offset-2 hover:underline">
                        ({reviews.length} {reviews.length === 1 ? "review" : "reviews"})
                      </span>
                    </button>
                  </>
                ) : (
                  <>
                    <span className="text-stone-300">|</span>
                    <button
                      type="button"
                      onClick={() => {
                        setReviewFormOpen(true);
                        setTimeout(
                          () => reviewsSectionRef.current?.scrollIntoView({ behavior: "smooth" }),
                          100
                        );
                      }}
                      className="text-xs font-semibold text-orange-600 hover:underline"
                    >
                      Be the first to review
                    </button>
                  </>
                )}
              </div>

              {/* DYNAMIC PRICE BLOCK */}
              <div className="my-4 p-4 rounded-2xl bg-gradient-to-r from-[#FFF9F2] to-[#FFF6F6] border border-orange-100/80">
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  {discount > 0 && (
                    <span className="text-2xl sm:text-3xl font-light text-rose-600">
                      -{discount}%
                    </span>
                  )}
                  <div className="flex items-start text-stone-900">
                    <span className="text-sm font-bold mt-1">₹</span>
                    <span className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                      {sellingPrice.toLocaleString("en-IN")}
                    </span>
                  </div>
                  {mrp > sellingPrice && (
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-100/80 px-2.5 py-0.5 rounded-full ml-auto">
                      Save ₹{(mrp - sellingPrice).toLocaleString("en-IN")}
                    </span>
                  )}
                </div>

                {mrp > sellingPrice && (
                  <p className="text-xs sm:text-sm text-stone-500 mt-1">
                    M.R.P.:{" "}
                    <span className="line-through font-medium">
                      ₹{mrp.toLocaleString("en-IN")}.00
                    </span>
                  </p>
                )}

                <p className="text-xs text-stone-600 mt-1 font-medium">
                  Inclusive of all taxes •{" "}
                  <span className="text-emerald-700 font-semibold">GST Invoice available</span>
                </p>
              </div>

              {/* SIZE SELECTOR (WITH MULTIPLE PHOTOS + MULTI-COLOR) */}
              {allSizes.length > 0 && (
                <div className="py-3.5 border-b border-stone-100">
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs sm:text-sm text-stone-500 font-medium">Size:</span>
                      <span className="text-xs sm:text-sm font-extrabold text-stone-900">
                        {selectedSize || "Select Size"}
                      </span>
                    </div>
                    {showSizeError && (
                      <span className="text-xs text-rose-600 font-bold">
                        * Please select a size
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    {allSizes.map((size, sIdx) => {
                      const variantObj = product.sizeVariants?.find((sv) => sv.label === size);
                      const isSelected = selectedSize === size;
                      const thumbUrl = resolveVariantThumbUrl(product, variantObj, sIdx);

                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => handleSelectSize(size)}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-2xl border-2 text-left transition-all duration-200 ${
                            isSelected
                              ? "border-orange-500 bg-orange-50/90 shadow-sm scale-[1.02]"
                              : "border-stone-200 bg-white hover:border-orange-300 hover:bg-orange-50/30"
                          }`}
                        >
                          {thumbUrl && (
                            <img
                              src={thumbUrl}
                              alt={`${product.name} ${size}`}
                              width={40}
                              height={40}
                              loading="lazy"
                              decoding="async"
                              className="w-10 h-10 rounded-xl object-cover border border-stone-200 flex-shrink-0"
                            />
                          )}
                          <div>
                            <div
                              className={`text-xs sm:text-sm font-extrabold ${
                                isSelected ? "text-orange-700" : "text-stone-900"
                              }`}
                            >
                              {size}
                            </div>
                            <div className="text-[11px] font-bold text-stone-600">
                              ₹
                              {(variantObj
                                ? variantObj.sellingPrice
                                : sellingPrice
                              ).toLocaleString("en-IN")}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* MULTI-COLOUR SELECTOR FOR SELECTED SIZE */}
              {activeColors.length > 0 && (
                <div className="py-3.5 border-b border-stone-100">
                  <div className="flex items-center gap-2 mb-2.5">
                    <span className="text-xs sm:text-sm text-stone-500 font-medium">Colour:</span>
                    <span className="text-xs sm:text-sm font-extrabold text-stone-900 uppercase">
                      {selectedColor?.name || activeColors[0].name}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {activeColors.map((cv, cIdx) => {
                      const isSelected = selectedColor?.name === cv.name;
                      return (
                        <button
                          key={cIdx}
                          type="button"
                          onClick={() => setSelectedColor(cv)}
                          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full border-2 text-xs font-bold transition-all ${
                            isSelected
                              ? "border-orange-500 bg-orange-50 text-orange-800 shadow-xs"
                              : "border-stone-200 bg-white text-stone-700 hover:border-orange-300"
                          }`}
                        >
                          <span
                            className="w-4 h-4 rounded-full border border-black/20 flex-shrink-0"
                            style={{ backgroundColor: cv.colorCode || "#800000" }}
                          />
                          <span>{cv.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TRUST GUARANTEES */}
              <div className="py-4 border-b border-stone-100 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {trustHighlights.map((item, idx) => {
                  const IconComponent = item.icon;
                  return (
                    <div
                      key={idx}
                      className="flex flex-col items-center text-center p-3 rounded-2xl bg-[#FFFBF5] border border-orange-100/80 transition-colors hover:border-orange-200"
                    >
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-100 to-rose-100 text-orange-600 flex items-center justify-center mb-1.5 shadow-2xs">
                        <IconComponent className="w-4 h-4 stroke-[2.2]" />
                      </div>
                      <span className="text-xs font-bold text-stone-800 leading-tight">
                        {item.label}
                      </span>
                      <span className="text-[10px] font-medium text-stone-400 mt-0.5">
                        {item.sub}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* QUANTITY + CTA */}
              <div className="py-4 border-b border-stone-100 space-y-3.5">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-bold text-stone-700">Quantity:</span>
                  <div className="flex items-center border border-stone-300 rounded-full overflow-hidden bg-white">
                    <button
                      type="button"
                      onClick={() => quantity > 1 && setQuantity(quantity - 1)}
                      className="w-8 h-8 hover:bg-orange-50 text-base font-bold flex items-center justify-center"
                    >
                      −
                    </button>
                    <span className="w-10 text-center text-sm font-bold">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (quantity < maxAvailable) setQuantity(quantity + 1);
                        else toast.error(`Max ${maxAvailable} available`);
                      }}
                      className="w-8 h-8 hover:bg-orange-50 text-base font-bold flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-xs font-medium text-stone-500">
                    {maxAvailable} available
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={product.stock === 0 || maxAvailable === 0}
                    className={`flex-1 py-3 px-6 rounded-full font-extrabold text-sm transition shadow-sm ${
                      product.stock > 0 && maxAvailable > 0
                        ? "bg-stone-900 hover:bg-stone-800 text-white active:scale-98"
                        : "bg-stone-200 text-stone-400 cursor-not-allowed"
                    }`}
                  >
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    disabled={product.stock === 0 || maxAvailable === 0}
                    className={`flex-1 py-3 px-6 rounded-full font-extrabold text-sm transition shadow-sm ${
                      product.stock > 0 && maxAvailable > 0
                        ? "bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white active:scale-98"
                        : "bg-stone-200 text-stone-400 cursor-not-allowed"
                    }`}
                  >
                    Buy Now
                  </button>
                </div>

                <div className="flex items-center gap-2 pt-1 max-w-md">
                  <input
                    type="text"
                    placeholder="Enter 6-digit delivery pincode"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    maxLength={6}
                    className="flex-1 px-4 py-2 bg-[#FFFBF5] border border-stone-200 rounded-full text-xs sm:text-sm outline-none focus:border-orange-400"
                  />
                  <button
                    type="button"
                    onClick={checkDelivery}
                    className="bg-orange-50 text-orange-700 hover:bg-orange-100 px-4 py-2 rounded-full text-xs font-bold transition"
                  >
                    Check
                  </button>
                  {deliveryAvailable !== null && (
                    <span
                      className={`text-xs font-bold ${
                        deliveryAvailable ? "text-emerald-600" : "text-rose-500"
                      }`}
                    >
                      {deliveryAvailable ? "✓ Deliverable" : "✗ Unavailable"}
                    </span>
                  )}
                </div>
              </div>

              {/* ALL ADMIN-ADDED PRODUCT DETAILS & SPECIFICATIONS */}
              {dynamicDetails.length > 0 && (
                <div className="py-4 border-b border-stone-100">
                  <h3 className="text-base font-extrabold text-stone-900 mb-2.5">
                    Product Details &amp; Specifications
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6 text-xs sm:text-sm">
                    {dynamicDetails.map((item) => (
                      <div
                        key={item.label}
                        className="flex justify-between items-start gap-3 py-1.5 border-b border-stone-100/70"
                      >
                        <span className="text-stone-500 font-medium flex-shrink-0">
                          {item.label}
                        </span>
                        <span className="font-bold text-stone-800 text-right">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ABOUT THIS ITEM */}
              {product.aboutThisItem && product.aboutThisItem.length > 0 && (
                <div className="py-4 border-b border-stone-100">
                  <h3 className="text-base font-extrabold text-stone-900 mb-2.5">
                    About this item
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-sm text-stone-700 list-disc pl-5 leading-relaxed">
                    {(showAllHighlights
                      ? product.aboutThisItem
                      : product.aboutThisItem.slice(0, 3)
                    ).map((item, idx) => (
                      <li key={idx}>
                        {item.heading && (
                          <strong className="text-stone-900">{item.heading} : </strong>
                        )}
                        <span>{item.detail}</span>
                      </li>
                    ))}
                  </ul>
                  {product.aboutThisItem.length > 3 && (
                    <button
                      type="button"
                      onClick={() => setShowAllHighlights(!showAllHighlights)}
                      className="text-orange-600 hover:underline text-xs font-bold mt-2"
                    >
                      {showAllHighlights ? "‹ See less" : "› See more product details"}
                    </button>
                  )}
                </div>
              )}

              {/* PRODUCT DESCRIPTION */}
              <div className="pt-4">
                <h3 className="text-base font-extrabold text-stone-900 mb-1.5">
                  Product Description
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 whitespace-pre-line leading-relaxed">
                  {showFullDescription || (product.description?.length || 0) <= 220
                    ? product.description
                    : `${product.description.slice(0, 220)}...`}
                </p>
                {(product.description?.length || 0) > 220 && (
                  <button
                    type="button"
                    onClick={() => setShowFullDescription(!showFullDescription)}
                    className="text-orange-600 hover:underline text-xs font-bold mt-1"
                  >
                    {showFullDescription ? "Show Less" : "Read More"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* CUSTOMER REVIEWS */}
        <div
          ref={reviewsSectionRef}
          className="mt-10 bg-white rounded-3xl shadow-[0_12px_45px_-12px_rgba(28,25,23,0.08)] p-5 sm:p-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-stone-900 flex items-center gap-2.5">
                <span className="w-1.5 h-6 bg-gradient-to-b from-orange-500 to-rose-500 rounded-full" />
                <span>Customer Reviews</span>
                {hasReviews && (
                  <span className="text-xs font-bold bg-orange-100 text-orange-700 px-2.5 py-0.5 rounded-full">
                    {reviews.length}
                  </span>
                )}
              </h2>
            </div>

            <div className="flex items-center gap-2.5 self-start sm:self-auto">
              {reviews.length > 1 && (
                <select
                  value={sortReviews}
                  onChange={(e) => setSortReviews(e.target.value as any)}
                  className="px-3.5 py-2 rounded-full border border-stone-200 bg-[#FFFBF5] text-xs font-semibold text-stone-700 outline-none focus:border-orange-400"
                >
                  <option value="newest">Most Recent</option>
                  <option value="highest">Highest Rated</option>
                  <option value="lowest">Lowest Rated</option>
                </select>
              )}

              <button
                type="button"
                onClick={() => setReviewFormOpen(!reviewFormOpen)}
                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white text-xs sm:text-sm font-bold shadow-sm transition"
              >
                {reviewFormOpen ? "Close Form" : "Write a Review"}
              </button>
            </div>
          </div>

          {reviewFormOpen && (
            <form
              onSubmit={handleReviewSubmit}
              className="mt-6 bg-[#FFFDF9] border border-orange-200/80 rounded-2xl p-5 space-y-4 shadow-xs"
            >
              <h3 className="text-base font-extrabold text-stone-900">Share Your Experience</h3>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Overall Rating *
                </label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setReviewRating(star)}
                      className="p-1 transition-transform hover:scale-110"
                    >
                      <svg
                        className={`w-7 h-7 ${
                          star <= (hoverRating || reviewRating)
                            ? "text-amber-400"
                            : "text-stone-200"
                        }`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-bold text-orange-600">
                    {reviewRating} out of 5
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-3.5 py-2 bg-white border border-stone-200 rounded-xl text-sm outline-none focus:border-orange-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Review Headline
                  </label>
                  <input
                    type="text"
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="e.g. Premium fabric & great stitching!"
                    className="w-full px-3.5 py-2 bg-white border border-stone-200 rounded-xl text-sm outline-none focus:border-orange-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Written Review *
                </label>
                <textarea
                  required
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="What did you like about the quality, size, or finish?"
                  className="w-full px-3.5 py-2 bg-white border border-stone-200 rounded-xl text-sm outline-none focus:border-orange-400"
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-6 py-2.5 rounded-full bg-stone-900 hover:bg-stone-800 text-white text-xs sm:text-sm font-bold transition disabled:opacity-50"
                >
                  {submittingReview ? "Publishing..." : "Submit Review"}
                </button>
                <button
                  type="button"
                  onClick={() => setReviewFormOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-stone-500 hover:text-stone-800"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {hasReviews && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 mt-6 border-t border-stone-100">
              <div className="lg:col-span-4 bg-[#FFFBF5] rounded-2xl p-5 border border-orange-100/70 self-start">
                <div className="flex items-center gap-3 mb-4">
                  <div className="text-4xl font-extrabold text-stone-900">{avgRating}</div>
                  <div>
                    {renderStarIcons(avgRating, "w-5 h-5")}
                    <p className="text-xs text-stone-500 font-medium mt-0.5">
                      Based on {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  {starBreakdown.map(({ star, count, pct }) => {
                    const isActiveFilter = filterStars === star;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFilterStars(isActiveFilter ? null : star)}
                        className={`w-full flex items-center gap-2.5 text-xs py-1 px-1.5 rounded-lg transition ${
                          isActiveFilter ? "bg-orange-100/80 font-bold" : "hover:bg-orange-50"
                        }`}
                      >
                        <span className="w-10 text-left font-semibold text-stone-700">
                          {star} star
                        </span>
                        <div className="flex-1 h-2 bg-stone-200/80 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-8 text-right text-stone-500 tabular-nums">{count}</span>
                      </button>
                    );
                  })}
                </div>

                {filterStars && (
                  <button
                    type="button"
                    onClick={() => setFilterStars(null)}
                    className="mt-3 text-xs font-bold text-orange-600 hover:underline"
                  >
                    Clear {filterStars}-star filter
                  </button>
                )}
              </div>

              <div className="lg:col-span-8 space-y-4">
                {displayedReviews.length === 0 ? (
                  <div className="text-center py-8 px-4 rounded-2xl bg-[#FFFBF5]">
                    <p className="text-sm font-bold text-stone-700">
                      No {filterStars}-star reviews found.
                    </p>
                  </div>
                ) : (
                  displayedReviews.map((rev, idx) => (
                    <div
                      key={rev._id || idx}
                      className="p-4 sm:p-5 rounded-2xl bg-[#FFFDF9] border border-stone-100 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-rose-500 text-white text-xs font-extrabold flex items-center justify-center">
                            {rev.userName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs sm:text-sm font-bold text-stone-900">
                                {rev.userName}
                              </span>
                              {rev.verified && (
                                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                                  Verified Buyer
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-0.5">
                              {renderStarIcons(rev.rating, "w-3.5 h-3.5")}
                              {rev.title && (
                                <span className="text-xs font-extrabold text-stone-800">
                                  {rev.title}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <span className="text-[11px] text-stone-400">
                          {new Date(rev.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-stone-600 leading-relaxed pl-10">
                        {rev.comment}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* RELATED PRODUCTS */}
        {relatedProducts.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl sm:text-2xl font-extrabold text-stone-900 mb-5 flex items-center gap-2.5">
              <span className="w-1.5 h-6 bg-gradient-to-b from-orange-500 to-rose-500 rounded-full" />
              <span>You May Also Like</span>
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {relatedProducts.map((rp) => {
                const rPrice = rp.sellingPrice ?? rp.price ?? 0;
                const rMrp = rp.mrp ?? rPrice;
                const rDisc =
                  rMrp > rPrice ? Math.round(((rMrp - rPrice) / rMrp) * 100) : 0;
                let img = FALLBACK_DETAIL_IMG;
                if (rp.media && rp.media.length > 0)
                  img = getImageUrl(
                    rp.media[0].thumbnail || rp.media[0].url || FALLBACK_DETAIL_IMG
                  );
                else if (rp.images && rp.images.length > 0) img = getImageUrl(rp.images[0]);

                return (
                  <div
                    key={rp._id}
                    className="group bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all overflow-hidden flex flex-col"
                  >
                    <Link
                      to={`/product/${rp.slug || rp._id}`}
                      className="block relative h-44 bg-gradient-to-b from-[#FFF9F2] to-[#FDF6EC] p-3"
                    >
                      <img
                        src={img}
                        alt={rp.name}
                        width={240}
                        height={176}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-contain group-hover:scale-105 transition duration-300"
                        onError={(e) => {
                          const el = e.currentTarget as HTMLImageElement;
                          el.onerror = null;
                          el.src = FALLBACK_DETAIL_IMG;
                        }}
                      />
                      {rDisc > 0 && (
                        <span className="absolute top-2 left-2 bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                          -{rDisc}%
                        </span>
                      )}
                    </Link>

                    <div className="p-3.5 flex-1 flex flex-col justify-between">
                      <Link to={`/product/${rp.slug || rp._id}`}>
                        <h3 className="text-xs sm:text-sm font-bold text-stone-800 group-hover:text-orange-600 line-clamp-2">
                          {rp.name}
                        </h3>
                      </Link>
                      <div className="mt-2">
                        <div className="flex items-baseline gap-1.5 mb-2">
                          <span className="font-extrabold text-stone-900 text-sm">
                            ₹{rPrice.toLocaleString("en-IN")}
                          </span>
                          {rMrp > rPrice && (
                            <span className="text-[11px] text-stone-400 line-through">
                              ₹{rMrp.toLocaleString("en-IN")}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRelatedAddToCart(rp)}
                          disabled={rp.stock <= 0}
                          className="w-full py-1.5 rounded-full text-xs font-bold bg-orange-50 text-orange-600 hover:bg-orange-500 hover:text-white transition"
                        >
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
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
        @keyframes fadeImg {
          from { opacity: 0.35; transform: scale(0.98); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fadeImg {
          animation: fadeImg 0.25s ease-out forwards;
        }
      `}</style>
    </div>
  );
}

