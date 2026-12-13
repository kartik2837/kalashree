// src/components/SearchBar.tsx
import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import apiClient, { BASE_URL } from "../api/apiClient";
import { FiSearch, FiX } from "react-icons/fi";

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

const SearchBar: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedTerm, setDebouncedTerm] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // 1. Fetch all products once
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await apiClient.get("/products");
        let products: Product[] = [];
        if (Array.isArray(response.data)) products = response.data;
        else if (response.data?.data) products = response.data.data;
        else if (response.data?.products) products = response.data.products;
        const active = products.filter((p) => p.isActive !== false);
        setAllProducts(active);
      } catch (error) {
        console.error("Search: Failed to fetch products", error);
      }
    };
    fetchProducts();
  }, []);

  // 2. Debounce user input (400ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedTerm(searchTerm);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // 3. Filter results when debounced term changes
  useEffect(() => {
    if (debouncedTerm.trim() === "") {
      setResults([]);
      setShowDropdown(false);
      return;
    }
    setLoading(true);
    const filtered = allProducts.filter((p) =>
      p.name.toLowerCase().includes(debouncedTerm.toLowerCase())
    );
    setResults(filtered.slice(0, 8));
    setShowDropdown(true);
    setLoading(false);
  }, [debouncedTerm, allProducts]);

  // 4. Close dropdown on outside click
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
    if (!imgPath) return "";
    if (imgPath.startsWith("http")) return imgPath;
    if (imgPath.startsWith("/uploads/")) return `${BASE_URL}${imgPath}`;
    if (imgPath.startsWith("uploads/")) return `${BASE_URL}/${imgPath}`;
    return `${BASE_URL}/uploads/${imgPath}`;
  };

  const getPrice = (product: Product) => {
    return product.sellingPrice ?? product.price ?? 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchTerm)}`);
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
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search for furniture, home decor..."
          className="w-full pl-10 pr-12 py-2.5 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm bg-white shadow-sm"
        />
        <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
        {searchTerm && (
          <button
            type="button"
            onClick={() => {
              setSearchTerm("");
              setDebouncedTerm("");
              setShowDropdown(false);
            }}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
          >
            <FiX className="w-4 h-4" />
          </button>
        )}
      </form>

      {/* Dropdown */}
      {showDropdown && (
        <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-xl shadow-2xl border border-gray-100 max-h-96 overflow-y-auto z-50">
          {loading ? (
            <div className="p-4 text-center text-gray-500 text-sm">Searching...</div>
          ) : results.length > 0 ? (
            <>
              {results.map((product) => (
                <button
                  key={product._id}
                  onClick={() => handleProductClick(product.slug)}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-amber-50 transition-colors text-left border-b border-gray-50 last:border-0"
                >
                  <div className="w-10 h-10 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                    <img
                      src={getImageUrl(product.images?.[0])}
                      alt={product.name}
                      className="w-full h-full object-cover"
                      onError={(e) => (e.target as HTMLImageElement).src = "https://via.placeholder.com/40"}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{product.name}</p>
                    <p className="text-xs text-gray-500">
                      {typeof product.category === "object" ? product.category.name : product.category || ""}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-amber-600">₹{getPrice(product).toLocaleString()}</span>
                </button>
              ))}
              <div className="p-2 border-t border-gray-100 bg-gray-50/50">
                <button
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