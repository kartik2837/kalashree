import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import apiClient, { BASE_URL } from "../api/apiClient";

interface Product {
  _id: string;
  name: string;
  slug: string;
  price: number;
  sellingPrice?: number;
  images: string[];
  category: string | { name: string };
  isActive?: boolean;
}

const FALLBACK_THUMB =
  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Crect width='100%25' height='100%25' fill='%23f3f4f6'/%3E%3C/svg%3E";

const SearchBar: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedTerm, setDebouncedTerm] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const hasFetchedRef = useRef(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Fetch products lazily only when user interacts with search
  const ensureProductsLoaded = useCallback(async () => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;
    try {
      setLoading(true);
      const response = await apiClient.get("/products");
      let products: Product[] = [];
      if (Array.isArray(response.data)) products = response.data;
      else if (Array.isArray(response.data?.data)) products = response.data.data;
      else if (Array.isArray(response.data?.products)) products = response.data.products;
      const active = products.filter((p) => p && p.isActive !== false);
      setAllProducts(active);
    } catch (error) {
      hasFetchedRef.current = false;
      console.error("Search: Failed to fetch products", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounce user input (300ms)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedTerm(searchTerm);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchTerm]);

  // Filter results when debounced term changes
  useEffect(() => {
    const query = debouncedTerm.trim().toLowerCase();
    if (!query) {
      setResults([]);
      setShowDropdown(false);
      return;
    }

    if (!hasFetchedRef.current) {
      ensureProductsLoaded();
    }

    const filtered = allProducts.filter((p) =>
      p.name.toLowerCase().includes(query)
    );
    setResults(filtered.slice(0, 8));
    setShowDropdown(true);
  }, [debouncedTerm, allProducts, ensureProductsLoaded]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getImageUrl = (imgPath?: string) => {
    if (!imgPath) return FALLBACK_THUMB;
    const clean = imgPath.trim();
    if (clean.startsWith("http")) {
      if (clean.includes("res.cloudinary.com") && clean.includes("/upload/") && !clean.includes("/upload/w_")) {
        return clean.replace("/upload/", "/upload/f_auto,q_auto:eco,w_80,c_limit/");
      }
      return clean;
    }
    const base = (BASE_URL || "").replace(/\/$/, "");
    if (clean.startsWith("/uploads/")) return `${base}${clean}`;
    if (clean.startsWith("uploads/")) return `${base}/${clean}`;
    return `${base}/uploads/${clean.replace(/^\/+/, "")}`;
  };

  const getPrice = (product: Product) => {
    return product.sellingPrice ?? product.price ?? 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchTerm.trim())}`);
      setShowDropdown(false);
      setSearchTerm("");
    }
  };

  const handleProductClick = (slug: string) => {
    navigate(`/product/${slug}`);
    setShowDropdown(false);
    setSearchTerm("");
  };

  return (
    <div ref={searchRef} className="relative w-full max-w-2xl">
      <form onSubmit={handleSubmit} className="relative">
        <input
          type="text"
          value={searchTerm}
          onFocus={ensureProductsLoaded}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search for furniture, home decor..."
          aria-label="Search products"
          className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm bg-white shadow-sm"
        />
        <svg
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z"
          />
        </svg>
        {searchTerm && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setSearchTerm("");
              setDebouncedTerm("");
              setShowDropdown(false);
            }}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </form>

      {showDropdown && (
        <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-xl shadow-2xl border border-gray-100 max-h-96 overflow-y-auto z-50">
          {loading ? (
            <div className="p-4 text-center text-gray-500 text-sm">Searching...</div>
          ) : results.length > 0 ? (
            <>
              {results.map((product) => (
                <button
                  type="button"
                  key={product._id}
                  onClick={() => handleProductClick(product.slug || product._id)}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-amber-50 transition-colors text-left border-b border-gray-50 last:border-0"
                >
                  <div className="w-10 h-10 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                    <img
                      src={getImageUrl(product.images?.[0])}
                      alt={product.name}
                      width={40}
                      height={40}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const img = e.currentTarget as HTMLImageElement;
                        img.onerror = null;
                        img.src = FALLBACK_THUMB;
                      }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{product.name}</p>
                    <p className="text-xs text-gray-500">
                      {typeof product.category === "object" ? product.category.name : product.category || ""}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-amber-600">
                    ₹{getPrice(product).toLocaleString("en-IN")}
                  </span>
                </button>
              ))}
              <div className="p-2 border-t border-gray-100 bg-gray-50/50">
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="w-full text-center text-sm text-amber-600 hover:text-amber-700 font-medium py-2 hover:bg-amber-50 rounded-lg transition-colors"
                >
                  View all {results.length} results for "{searchTerm}"
                </button>
              </div>
            </>
          ) : (
            <div className="p-6 text-center text-gray-500 text-sm">
              No products found for <span className="font-medium text-gray-700">"{searchTerm}"</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
