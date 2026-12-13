import { useState, useEffect, useMemo } from "react";
import {
  FiFilter,
  FiSearch,
  FiX,
  FiChevronDown,
  FiChevronUp,
  FiRotateCcw,
  FiCheck,
  FiSliders,
  FiRefreshCw,
} from "react-icons/fi";
import ProductCard from "../components/ProductCard";
import apiClient, { BASE_URL } from "../api/apiClient";
import { applyPageSEO } from "../utils/seo";
import toast from "react-hot-toast";

interface Product {
  _id: string;
  name: string;
  slug?: string;
  price?: number;
  sellingPrice?: number;
  mrp?: number;
  originalPrice?: number;
  images?: string[];
  media?: {
    type: "image" | "video";
    url: string;
    thumbnail?: string;
  }[];
  category?:
    | {
        _id?: string;
        name?: string;
        slug?: string;
      }
    | string;
  subcategory?: string;
  stock?: number;
  description?: string;
  isActive?: boolean;
  createdAt?: string;
}

interface Category {
  _id: string;
  name: string;
  slug?: string;
  isActive?: boolean;
}

const MAX_PRICE_LIMIT = 1000000;

function resolveMediaUrl(raw?: string): string {
  const url = (raw || "").trim();
  if (!url) return "/placeholder-image.jpg";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return encodeURI(url);
  }
  const cleanBase = (BASE_URL || "").replace(/\/$/, "");
  if (url.startsWith("/uploads/")) return encodeURI(`${cleanBase}${url}`);
  if (url.startsWith("uploads/")) return encodeURI(`${cleanBase}/${url}`);
  if (url.startsWith("/")) return encodeURI(`${cleanBase}${url}`);
  return encodeURI(`${cleanBase}/uploads/${url}`);
}

function extractArrayItems(payload: unknown, keys: string[]): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return [];
  const obj = payload as Record<string, unknown>;
  for (const key of keys) {
    if (Array.isArray(obj[key])) return obj[key] as unknown[];
    if (obj.data && typeof obj.data === "object") {
      const nested = (obj.data as Record<string, unknown>)[key];
      if (Array.isArray(nested)) return nested;
    }
  }
  if (Array.isArray(obj.data)) return obj.data as unknown[];
  return [];
}

const PRICE_PRESETS = [
  { label: "All Prices", max: MAX_PRICE_LIMIT },
  { label: "Under ₹500", max: 500 },
  { label: "Under ₹1,000", max: 1000 },
  { label: "Under ₹2,500", max: 2500 },
  { label: "Under ₹5,000", max: 5000 },
];

const DISCOUNT_OPTIONS = [
  { label: "10% or more", value: 10 },
  { label: "20% or more", value: 20 },
  { label: "30% or more", value: 30 },
  { label: "50% or more", value: 50 },
];

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("default");
  const [maxPrice, setMaxPrice] = useState<number>(MAX_PRICE_LIMIT);
  const [minDiscount, setMinDiscount] = useState<number>(0);
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false);
  const [openSections, setOpenSections] = useState({
    category: true,
    price: true,
    discount: true,
    availability: true,
  });

  useEffect(() => {
    applyPageSEO({
      title: "All Home Linens, Bedsheets & Essentials | Kalashree Homz",
      description:
        "Browse Kalashree Homz collection of cotton bedsheets, bath linens, cushion covers, and home essentials across India with filter and price options.",
      canonicalPath: "/products",
    });
  }, []);

  const toggleSection = (key: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [prodRes, catRes] = await Promise.all([
        apiClient
          .get(`/products?limit=1000&all=true&t=${Date.now()}`)
          .catch(() => apiClient.get("/products").catch(() => null)),
        apiClient
          .get(`/categories?limit=200&t=${Date.now()}`)
          .catch(() => apiClient.get("/categories").catch(() => null)),
      ]);

      const prodPayload =
        prodRes && typeof prodRes === "object" && "data" in prodRes
          ? (prodRes as { data: unknown }).data
          : prodRes;
      const catPayload =
        catRes && typeof catRes === "object" && "data" in catRes
          ? (catRes as { data: unknown }).data
          : catRes;

      const rawProducts = extractArrayItems(prodPayload, ["products", "items"]) as Product[];
      const visibleProducts = rawProducts.filter((p) => p && p.isActive !== false);
      setProducts(visibleProducts);

      const rawCategories = extractArrayItems(catPayload, ["categories", "items"]) as Category[];
      const visibleCategories = rawCategories.filter((c) => c && c.isActive !== false);
      setCategories(visibleCategories);
    } catch {
      toast.error("Failed to load products");
      setProducts([]);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  const getProductPrice = (p: Product): number => Number(p.sellingPrice ?? p.price ?? 0);
  const getProductMrp = (p: Product): number => Number(p.mrp ?? p.originalPrice ?? 0);

  const getDiscountPercent = (p: Product): number => {
    const selling = getProductPrice(p);
    const mrp = getProductMrp(p);
    if (mrp <= selling || mrp <= 0) return 0;
    return Math.round(((mrp - selling) / mrp) * 100);
  };

  const getCategoryId = (p: Product): string => {
    if (!p.category) return "";
    if (typeof p.category === "object") return String(p.category._id || p.category.name || "");
    return String(p.category);
  };

  const getCategoryName = (p: Product): string => {
    if (!p.category) return "Home Essentials";
    if (typeof p.category === "object") return p.category.name || "Home Essentials";
    const matchedCat = categories.find(
      (c) => c._id === p.category || c.slug === p.category || c.name === p.category
    );
    return matchedCat?.name || String(p.category);
  };

  const getProductImages = (p: Product): string[] => {
    const urls: string[] = [];
    if (Array.isArray(p.media)) {
      for (const m of p.media) {
        if (m.type === "image" && m.url) urls.push(resolveMediaUrl(m.url));
        else if (m.type === "video" && m.thumbnail) urls.push(resolveMediaUrl(m.thumbnail));
      }
    }
    if (Array.isArray(p.images)) {
      for (const img of p.images) {
        if (img) urls.push(resolveMediaUrl(img));
      }
    }
    return urls.length > 0 ? Array.from(new Set(urls)) : ["/placeholder-image.jpg"];
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of products) {
      const id = getCategoryId(p);
      if (id) counts[id] = (counts[id] || 0) + 1;
    }
    return counts;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();

    const list = products.filter((product) => {
      const catId = getCategoryId(product);
      const catName = getCategoryName(product);
      const price = getProductPrice(product);
      const discount = getDiscountPercent(product);
      const stock = Number(product.stock ?? 1);

      const matchesSearch =
        q === "" ||
        String(product.name || "").toLowerCase().includes(q) ||
        catName.toLowerCase().includes(q) ||
        String(product.subcategory || "").toLowerCase().includes(q);

      const matchesCategory =
        selectedCategory === "all" ||
        catId === selectedCategory ||
        catName.toLowerCase() === selectedCategory.toLowerCase();

      const matchesPrice = maxPrice >= MAX_PRICE_LIMIT || price <= maxPrice;
      const matchesDiscount = minDiscount === 0 || discount >= minDiscount;
      const matchesStock = !onlyInStock || stock > 0;

      return matchesSearch && matchesCategory && matchesPrice && matchesDiscount && matchesStock;
    });

    if (sortBy === "price-low") {
      return [...list].sort((a, b) => getProductPrice(a) - getProductPrice(b));
    }
    if (sortBy === "price-high") {
      return [...list].sort((a, b) => getProductPrice(b) - getProductPrice(a));
    }
    if (sortBy === "discount") {
      return [...list].sort((a, b) => getDiscountPercent(b) - getDiscountPercent(a));
    }
    if (sortBy === "name-asc") {
      return [...list].sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
    }
    if (sortBy === "name-desc") {
      return [...list].sort((a, b) => String(b.name || "").localeCompare(String(a.name || "")));
    }
    return [...list].sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }, [products, categories, searchTerm, selectedCategory, maxPrice, minDiscount, onlyInStock, sortBy]);

  const activeFilterCount =
    (searchTerm.trim() !== "" ? 1 : 0) +
    (selectedCategory !== "all" ? 1 : 0) +
    (maxPrice < MAX_PRICE_LIMIT ? 1 : 0) +
    (minDiscount > 0 ? 1 : 0) +
    (onlyInStock ? 1 : 0);

  const clearAllFilters = () => {
    setSearchTerm("");
    setSelectedCategory("all");
    setSortBy("default");
    setMaxPrice(MAX_PRICE_LIMIT);
    setMinDiscount(0);
    setOnlyInStock(false);
  };

  const renderFilterSidebarContent = () => (
    <div className="bg-white border border-stone-200/90 rounded-3xl shadow-sm overflow-hidden">
      <div className="px-5 py-4 bg-gradient-to-r from-orange-50 to-amber-50/70 border-b border-orange-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-orange-500 text-white flex items-center justify-center shadow-sm">
            <FiSliders className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-extrabold text-sm text-stone-900 leading-none">Filters</h3>
            <p className="text-[11px] text-stone-500 mt-0.5">
              {activeFilterCount > 0 ? `${activeFilterCount} active` : "Refine collection"}
            </p>
          </div>
        </div>

        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-[11px] font-extrabold transition"
          >
            <FiRotateCcw className="w-3 h-3" />
            Reset
          </button>
        )}
      </div>

      <div className="p-4 border-b border-stone-100">
        <div className="relative">
          <FiSearch className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search bedsheet, towel..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-8 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-medium text-stone-800 placeholder:text-stone-400 focus:bg-white focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
            >
              <FiX className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="border-b border-stone-100">
        <button
          type="button"
          onClick={() => toggleSection("category")}
          className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-stone-50/70 transition"
        >
          <span className="text-xs font-extrabold uppercase tracking-wider text-stone-800">
            Categories
          </span>
          {openSections.category ? (
            <FiChevronUp className="w-4 h-4 text-stone-500" />
          ) : (
            <FiChevronDown className="w-4 h-4 text-stone-500" />
          )}
        </button>

        {openSections.category && (
          <div className="px-4 pb-4 space-y-1 max-h-60 overflow-y-auto">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition ${
                selectedCategory === "all"
                  ? "bg-orange-500 text-white shadow-sm"
                  : "text-stone-700 hover:bg-stone-100"
              }`}
            >
              <span className="flex items-center gap-2">
                <span
                  className={`w-3.5 h-3.5 rounded-full flex items-center justify-center border ${
                    selectedCategory === "all"
                      ? "border-white bg-white text-orange-600"
                      : "border-stone-300"
                  }`}
                >
                  {selectedCategory === "all" && <FiCheck className="w-2.5 h-2.5 stroke-[3]" />}
                </span>
                All Collections
              </span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
                  selectedCategory === "all"
                    ? "bg-white/20 text-white"
                    : "bg-stone-100 text-stone-600"
                }`}
              >
                {products.length}
              </span>
            </button>

            {categories.map((cat) => {
              const active = selectedCategory === cat._id;
              const count = categoryCounts[cat._id] ?? 0;
              return (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => setSelectedCategory(cat._id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition ${
                    active
                      ? "bg-orange-50 text-orange-700 border border-orange-200"
                      : "text-stone-700 hover:bg-stone-100"
                  }`}
                >
                  <span className="flex items-center gap-2 truncate pr-2">
                    <span
                      className={`w-3.5 h-3.5 rounded-full flex items-center justify-center border flex-shrink-0 ${
                        active ? "border-orange-500 bg-orange-500 text-white" : "border-stone-300"
                      }`}
                    >
                      {active && <FiCheck className="w-2.5 h-2.5 stroke-[3]" />}
                    </span>
                    <span className="truncate">{cat.name}</span>
                  </span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold flex-shrink-0 ${
                      active ? "bg-orange-500 text-white" : "bg-stone-100 text-stone-500"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="border-b border-stone-100">
        <button
          type="button"
          onClick={() => toggleSection("price")}
          className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-stone-50/70 transition"
        >
          <span className="text-xs font-extrabold uppercase tracking-wider text-stone-800">
            Price Range
          </span>
          {openSections.price ? (
            <FiChevronUp className="w-4 h-4 text-stone-500" />
          ) : (
            <FiChevronDown className="w-4 h-4 text-stone-500" />
          )}
        </button>

        {openSections.price && (
          <div className="px-5 pb-4 space-y-3">
            <div className="flex items-center justify-between bg-stone-50 border border-stone-200 rounded-xl px-3 py-2">
              <span className="text-[11px] font-bold text-stone-500">Limit</span>
              <span className="text-sm font-extrabold text-orange-600">
                {maxPrice >= MAX_PRICE_LIMIT
                  ? "Any Price"
                  : `Up to ₹${maxPrice.toLocaleString("en-IN")}`}
              </span>
            </div>

            <input
              type="range"
              min="500"
              max={MAX_PRICE_LIMIT}
              step="500"
              value={maxPrice}
              onChange={(e) => setMaxPrice(parseInt(e.target.value, 10))}
              className="w-full accent-orange-500 cursor-pointer h-1.5 bg-stone-200 rounded-lg"
            />

            <div className="flex flex-wrap gap-1.5 pt-1">
              {PRICE_PRESETS.map((preset) => {
                const isSelected = maxPrice === preset.max;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setMaxPrice(preset.max)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                      isSelected
                        ? "bg-orange-500 border-orange-500 text-white"
                        : "bg-white border-stone-200 text-stone-600 hover:border-orange-300"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="border-b border-stone-100">
        <button
          type="button"
          onClick={() => toggleSection("discount")}
          className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-stone-50/70 transition"
        >
          <span className="text-xs font-extrabold uppercase tracking-wider text-stone-800">
            Discount
          </span>
          {openSections.discount ? (
            <FiChevronUp className="w-4 h-4 text-stone-500" />
          ) : (
            <FiChevronDown className="w-4 h-4 text-stone-500" />
          )}
        </button>

        {openSections.discount && (
          <div className="px-5 pb-4 space-y-1.5">
            {DISCOUNT_OPTIONS.map((opt) => {
              const checked = minDiscount === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setMinDiscount(checked ? 0 : opt.value)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition ${
                    checked
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "text-stone-600 hover:bg-stone-50"
                  }`}
                >
                  <span>{opt.label}</span>
                  <span
                    className={`w-4 h-4 rounded-md flex items-center justify-center border ${
                      checked
                        ? "bg-emerald-600 border-emerald-600 text-white"
                        : "border-stone-300 bg-white"
                    }`}
                  >
                    {checked && <FiCheck className="w-3 h-3 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="p-4">
        <label className="flex items-center justify-between cursor-pointer bg-stone-50 hover:bg-orange-50/60 border border-stone-200/80 rounded-2xl px-3.5 py-3 transition">
          <div>
            <p className="text-xs font-extrabold text-stone-800">In Stock Only</p>
            <p className="text-[11px] text-stone-500">Hide sold-out items</p>
          </div>
          <div className="relative">
            <input
              type="checkbox"
              checked={onlyInStock}
              onChange={(e) => setOnlyInStock(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-10 h-5 bg-stone-300 rounded-full peer peer-checked:bg-orange-500 transition" />
            <div className="w-4 h-4 bg-white rounded-full shadow absolute top-0.5 left-0.5 peer-checked:translate-x-5 transition" />
          </div>
        </label>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFFBF5] pt-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="h-36 rounded-3xl bg-orange-100/60 animate-pulse" />
          <div className="flex gap-6">
            <div className="hidden md:block w-72 h-96 rounded-3xl bg-white border border-stone-100 animate-pulse" />
            <div className="flex-1 grid grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="h-72 rounded-2xl bg-white border border-stone-100 animate-pulse"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFBF5] pb-16">
      <div className="bg-gradient-to-r from-stone-900 via-stone-800 to-orange-950 text-white pt-24 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-block bg-orange-500/20 border border-orange-400/30 text-orange-300 text-xs font-extrabold uppercase tracking-wider px-3.5 py-1 rounded-full mb-3">
            Kalashree Homz Collection
          </span>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Luxury Home Linens &amp; Essentials
              </h1>
              <p className="text-stone-300 text-sm sm:text-base mt-1.5 max-w-2xl">
                Premium bedsheets, plush towels, designer cushion covers, and curtains crafted for everyday comfort.
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl px-4 py-2.5 text-sm self-start md:self-auto">
              <span className="text-orange-400 font-extrabold text-lg">
                {filteredProducts.length}
              </span>{" "}
              <span className="text-stone-200 font-medium">Products Found</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="lg:hidden mb-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="flex-1 bg-white border border-stone-200 shadow-sm rounded-2xl py-3 px-4 text-sm font-extrabold text-stone-800 flex items-center justify-center gap-2"
          >
            <FiFilter className="w-4 h-4 text-orange-500" />
            <span>Filter Products</span>
            {activeFilterCount > 0 && (
              <span className="bg-orange-500 text-white text-[11px] font-extrabold px-2 py-0.5 rounded-full">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {mobileDrawerOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden flex justify-end"
            onClick={() => setMobileDrawerOpen(false)}
          >
            <div
              className="w-full max-w-sm bg-[#FFFBF5] h-full overflow-y-auto p-4 space-y-4 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between bg-white px-4 py-3 rounded-2xl border border-stone-200">
                <span className="font-extrabold text-sm text-stone-900">Filter &amp; Refine</span>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="p-1.5 rounded-lg bg-stone-100 text-stone-700"
                >
                  <FiX className="w-4 h-4" />
                </button>
              </div>

              {renderFilterSidebarContent()}

              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="w-full py-3 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-extrabold shadow-lg"
              >
                Show {filteredProducts.length} Products
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          <aside className="hidden lg:block w-72 flex-shrink-0 sticky top-24">
            {renderFilterSidebarContent()}
          </aside>

          <div className="flex-1 w-full">
            <div className="bg-white border border-stone-200/90 rounded-2xl px-4 py-3 mb-4 shadow-sm flex flex-wrap justify-between items-center gap-3">
              <p className="text-sm text-stone-600 font-medium">
                Showing{" "}
                <span className="font-extrabold text-stone-900">{filteredProducts.length}</span> of{" "}
                <span className="font-bold text-stone-800">{products.length}</span> products
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={fetchData}
                  title="Refresh products"
                  className="p-2 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 transition"
                >
                  <FiRefreshCw className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-bold text-stone-500">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="border border-stone-200 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-bold text-stone-700 bg-stone-50 focus:outline-none focus:border-orange-400"
                >
                  <option value="default">Latest Arrivals</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="discount">Highest Discount</option>
                  <option value="name-asc">Name: A to Z</option>
                  <option value="name-desc">Name: Z to A</option>
                </select>
              </div>
            </div>

            {activeFilterCount > 0 && (
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {selectedCategory !== "all" && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-bold">
                    Category:{" "}
                    {categories.find((c) => c._id === selectedCategory)?.name || selectedCategory}
                    <button type="button" onClick={() => setSelectedCategory("all")}>
                      <FiX className="w-3.5 h-3.5" />
                    </button>
                  </span>
                )}
                {maxPrice < MAX_PRICE_LIMIT && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-bold">
                    Under ₹{maxPrice.toLocaleString("en-IN")}
                    <button type="button" onClick={() => setMaxPrice(MAX_PRICE_LIMIT)}>
                      <FiX className="w-3.5 h-3.5" />
                    </button>
                  </span>
                )}
                {minDiscount > 0 && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                    {minDiscount}%+ Off
                    <button type="button" onClick={() => setMinDiscount(0)}>
                      <FiX className="w-3.5 h-3.5" />
                    </button>
                  </span>
                )}
                {onlyInStock && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-200 text-stone-800 text-xs font-bold">
                    In Stock Only
                    <button type="button" onClick={() => setOnlyInStock(false)}>
                      <FiX className="w-3.5 h-3.5" />
                    </button>
                  </span>
                )}
                {searchTerm.trim() !== "" && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-200 text-stone-800 text-xs font-bold">
                    &ldquo;{searchTerm}&rdquo;
                    <button type="button" onClick={() => setSearchTerm("")}>
                      <FiX className="w-3.5 h-3.5" />
                    </button>
                  </span>
                )}
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs font-extrabold text-rose-600 hover:underline ml-1"
                >
                  Clear All
                </button>
              </div>
            )}

            {filteredProducts.length === 0 ? (
              <div className="bg-white border border-stone-200/90 rounded-3xl p-12 text-center shadow-sm">
                <h3 className="text-lg font-extrabold text-stone-800 mb-1">
                  No matching products found
                </h3>
                <p className="text-sm text-stone-500 mb-4">
                  Try clearing one or more filters to explore all Kalashree Homz items.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-extrabold transition"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredProducts.map((product) => {
                  const sellingPrice = getProductPrice(product);
                  const originalPrice = getProductMrp(product);
                  const images = getProductImages(product);
                  const stockCount = Number(product.stock ?? 1);

                  const productForCard = {
                    id: product._id,
                    _id: product._id,
                    name: product.name,
                    price: sellingPrice,
                    originalPrice,
                    images,
                    category: getCategoryName(product),
                    inStock: stockCount > 0,
                    slug: product.slug || product._id,
                    description: product.description || "",
                  };

                  return <ProductCard key={product._id} product={productForCard} />;
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}