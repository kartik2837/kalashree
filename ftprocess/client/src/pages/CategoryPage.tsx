import { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import apiClient, { BASE_URL } from "../api/apiClient";
import { useCart } from "../context/CartContext";
import { applyPageSEO } from "../utils/seo";
import toast from "react-hot-toast";
import {
  FiGrid,
  FiChevronDown,
  FiChevronUp,
  FiShoppingCart,
  FiSearch,
  FiX,
  FiCheckCircle,
  FiArrowRight,
  FiSliders,
  FiTag,
  FiHome,
  FiList,
} from "react-icons/fi";

const slugify = (str: string) =>
  str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

interface Category {
  _id: string;
  name: string;
  slug: string;
  image?: string;
  description?: string;
  isActive?: boolean;
}

interface Product {
  _id: string;
  name: string;
  slug: string;
  price?: number;
  sellingPrice?: number;
  mrp?: number;
  images: string[];
  media?: { type: "image" | "video"; url: string; thumbnail?: string }[];
  category: { _id: string; name: string; slug: string } | string;
  subcategory?: string;
  stock: number;
  description: string;
  isActive: boolean;
  createdAt: string;
}

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [currentCategory, setCurrentCategory] = useState<Category | null>(null);
  const [allCategories, setAllCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [sortBy, setSortBy] = useState("default");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100000]);
  const [selectedSubcategory, setSelectedSubcategory] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const resetFilters = useCallback(() => {
    setPriceRange([0, 100000]);
    setSelectedSubcategory("");
    setInStockOnly(false);
    setSearchTerm("");
    setDebouncedSearchTerm("");
    setSortBy("default");
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearchTerm(searchTerm), 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const fetchAllData = useCallback(async () => {
    if (!slug) return;

    try {
      setLoading(true);
      setError(null);

      const isAll = slug === "all" || slug === "sab";

      let productsData: any = [];
      try {
        const res = await apiClient.get("/products");
        productsData = res.data;
      } catch {
        /* fallback */
      }

      let productsArray: Product[] = [];
      if (Array.isArray(productsData)) productsArray = productsData;
      else if (productsData?.data) productsArray = productsData.data;
      else if (productsData?.products) productsArray = productsData.products;

      const activeProducts = productsArray.filter((p) => p?.isActive === true);

      let categoriesData: any = [];
      try {
        const res = await apiClient.get("/categories");
        categoriesData = res.data;
      } catch {
        /* fallback */
      }

      let categoriesArray: Category[] = [];
      if (Array.isArray(categoriesData)) categoriesArray = categoriesData;
      else if (categoriesData?.data) categoriesArray = categoriesData.data;
      else if (categoriesData?.categories) categoriesArray = categoriesData.categories;

      const activeCategories = categoriesArray.filter((c) => c?.isActive !== false);
      setAllCategories(activeCategories);

      if (isAll) {
        setCurrentCategory({
          _id: "all",
          name: "All Products",
          slug: "all",
          isActive: true,
        });
        setProducts(activeProducts);
        resetFilters();
        setLoading(false);
        return;
      }

      const found = activeCategories.find(
        (c) => c?.slug?.toLowerCase() === slug?.toLowerCase()
      );

      if (!found) {
        const matchingSub = activeProducts.some((p) => {
          if (!p.subcategory) return false;
          const raw = p.subcategory.toLowerCase();
          const slugified = slugify(p.subcategory);
          return raw === slug?.toLowerCase() || slugified === slug?.toLowerCase();
        });

        if (matchingSub) {
          const formattedName = slug
            .replace(/-/g, " ")
            .replace(/\b\w/g, (l) => l.toUpperCase());

          setCurrentCategory({
            _id: "sub-" + slug,
            name: formattedName,
            slug: slug,
            isActive: true,
          });

          const subProducts = activeProducts.filter((p) => {
            if (!p.subcategory) return false;
            const raw = p.subcategory.toLowerCase();
            const slugified = slugify(p.subcategory);
            return raw === slug?.toLowerCase() || slugified === slug?.toLowerCase();
          });
          setProducts(subProducts);
          resetFilters();
          setLoading(false);
          return;
        }

        setError(`Category "${slug}" not found`);
        setLoading(false);
        return;
      }

      setCurrentCategory(found);

      const categoryProducts = activeProducts.filter((p) => {
        if (!p || !p.category) return false;
        let catSlug = "";
        if (typeof p.category === "object" && p.category !== null && "slug" in p.category) {
          catSlug = p.category.slug?.toLowerCase() || "";
        } else if (typeof p.category === "string") {
          catSlug = p.category.toLowerCase();
        }
        return catSlug === found.slug?.toLowerCase();
      });

      setProducts(categoryProducts);
      resetFilters();
    } catch (err: any) {
      setError(err?.message || "Failed to load category");
    } finally {
      setLoading(false);
    }
  }, [slug, resetFilters]);

  useEffect(() => {
    if (slug) fetchAllData();
  }, [slug, fetchAllData]);

  useEffect(() => {
    if (!currentCategory) return;
    const label =
      currentCategory.slug === "all" || currentCategory.slug === "sab"
        ? "All Products"
        : currentCategory.name;
    applyPageSEO({
      title: `${label} Online | Kalashree Homz`,
      description:
        currentCategory.description ||
        `Shop ${label} from Kalashree Homz — quality home textiles and living essentials across India.`,
      canonicalPath: `/category/${currentCategory.slug || slug || "all"}`,
    });
  }, [currentCategory, slug]);

  const { subcategorySlugs, subcategoryCounts, subcategoryMap } = useMemo(() => {
    const map = new Map<string, string>();
    const counts: Record<string, number> = {};

    products.forEach((p) => {
      if (p.subcategory) {
        const slugified = slugify(p.subcategory);
        if (!map.has(slugified)) {
          map.set(slugified, p.subcategory);
        }
        counts[slugified] = (counts[slugified] || 0) + 1;
      }
    });

    return {
      subcategorySlugs: Array.from(map.keys()),
      subcategoryCounts: counts,
      subcategoryMap: map,
    };
  }, [products]);

  const getSellingPrice = (p: Product) => p.sellingPrice ?? p.price ?? 0;
  const getMrp = (p: Product) => p.mrp ?? null;
  const getImageUrl = (path: string) => {
    if (!path) return "https://via.placeholder.com/400x400?text=No+Image";
    if (path.startsWith("http")) return encodeURI(path);
    const cleanBase = (BASE_URL || "").replace(/\/$/, "");
    if (path.startsWith("/uploads/")) return encodeURI(`${cleanBase}${path}`);
    if (path.startsWith("uploads/")) return encodeURI(`${cleanBase}/${path}`);
    return encodeURI(`${cleanBase}/uploads/${path}`);
  };
  const getProductImage = (p: Product) => {
    if (p.media?.length) return p.media[0].thumbnail || p.media[0].url;
    if (p.images?.length) return getImageUrl(p.images[0]);
    return "https://via.placeholder.com/400x400?text=No+Image";
  };

  const filteredProducts = products.filter((p) => {
    const price = getSellingPrice(p);
    const matchesPrice = price >= priceRange[0] && price <= priceRange[1];
    const matchesSubcategory = selectedSubcategory
      ? slugify(p.subcategory || "") === selectedSubcategory
      : true;
    const matchesStock = inStockOnly ? p.stock > 0 : true;
    const matchesSearch = debouncedSearchTerm
      ? p.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
      : true;
    return matchesPrice && matchesSubcategory && matchesStock && matchesSearch;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case "price-low-high":
        return getSellingPrice(a) - getSellingPrice(b);
      case "price-high-low":
        return getSellingPrice(b) - getSellingPrice(a);
      case "name-az":
        return a.name.localeCompare(b.name);
      case "name-za":
        return b.name.localeCompare(a.name);
      default:
        return 0;
    }
  });

  const handleSubcategoryClick = (subSlug: string) => {
    if (!subSlug) return;
    setSelectedSubcategory((prev) => (prev === subSlug ? "" : subSlug));
  };

  const handleAddToCart = (product: Product) => {
    if (product.stock === 0) return toast.error("Out of stock!");
    let categoryName = "Product";
    if (
      typeof product.category === "object" &&
      product.category !== null &&
      "name" in product.category
    ) {
      categoryName = product.category.name;
    }
    const cartProduct = {
      _id: product._id,
      id: product._id,
      name: product.name,
      price: getSellingPrice(product),
      images: product.images && product.images.length > 0 ? product.images : [],
      category: categoryName,
      stock: product.stock,
      description: product.description,
      isActive: product.isActive,
      slug: product.slug,
    };
    addToCart(cartProduct, 1);
    toast.success(`Added ${product.name} to cart!`);
  };

  const handleBuyNow = (product: Product) => {
    if (product.stock === 0) return;
    let categoryName = "Product";
    if (
      typeof product.category === "object" &&
      product.category !== null &&
      "name" in product.category
    ) {
      categoryName = product.category.name;
    }
    const cartProduct = {
      _id: product._id,
      id: product._id,
      name: product.name,
      price: getSellingPrice(product),
      images: product.images && product.images.length > 0 ? product.images : [],
      category: categoryName,
      stock: product.stock,
      description: product.description,
      isActive: product.isActive,
      slug: product.slug,
    };
    addToCart(cartProduct, 1);
    toast.success(`Proceeding to checkout for ${product.name}`);
    navigate("/cart");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-600 mx-auto" />
          <p className="mt-3 text-gray-600">Loading products...</p>
        </div>
      </div>
    );
  }

  if (error || !currentCategory) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20">
        <div className="container mx-auto px-4 max-w-7xl py-12">
          <div className="text-center max-w-2xl mx-auto bg-white rounded-2xl shadow-lg p-12">
            <div className="text-6xl mb-4">🔍</div>
            <h1 className="text-3xl font-bold text-gray-800 mb-3">Category Not Found</h1>
            <p className="text-gray-500 mb-6">
              {error || `Category "${slug}" not found.`}
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link
                to="/products"
                className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-2.5 rounded-lg font-semibold transition"
              >
                Browse All Products
              </Link>
              <Link
                to="/"
                className="border-2 border-gray-300 text-gray-600 px-6 py-2.5 rounded-lg font-semibold hover:bg-gray-50 transition"
              >
                Go Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="h-20 md:h-24 lg:h-28" />

      <div className="container mx-auto px-4 max-w-7xl py-6">
        <div className="text-sm text-gray-500 mb-6 flex items-center space-x-2">
          <Link to="/" className="hover:text-amber-600 transition flex items-center gap-1">
            <FiHome className="w-3.5 h-3.5" />
            Home
          </Link>
          <span className="text-gray-300">/</span>
          <Link to="/products" className="hover:text-amber-600 transition">
            Products
          </Link>
          <span className="text-gray-300">/</span>
          <span className="text-amber-700 font-medium">
            {currentCategory.slug === "all" || currentCategory.slug === "sab"
              ? "All Products"
              : currentCategory.name}
          </span>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <div className="flex flex-col md:flex-row items-center gap-4">
            {currentCategory.image && (
              <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-gray-50 border border-gray-100">
                <img
                  src={getImageUrl(currentCategory.image)}
                  alt={currentCategory.name}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                {currentCategory.slug === "all" || currentCategory.slug === "sab"
                  ? "All Products"
                  : currentCategory.name}
              </h1>
              {currentCategory.description && (
                <p className="text-gray-500 text-sm mt-1">{currentCategory.description}</p>
              )}
              <p className="text-sm text-gray-400 mt-1">{products.length} products found</p>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <div className="relative max-w-2xl">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search products in this category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-12 py-3 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white shadow-sm text-sm"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
              >
                <FiX className="w-4 h-4" />
              </button>
            )}
          </div>
          {searchTerm && (
            <p className="text-xs text-gray-400 mt-1.5">
              Found <span className="font-medium text-amber-600">{sortedProducts.length}</span>{" "}
              results for &ldquo;{searchTerm}&rdquo;
            </p>
          )}
        </div>

        {subcategorySlugs.length > 0 && (
          <div className="mb-6">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedSubcategory("")}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
                  selectedSubcategory === ""
                    ? "bg-amber-500 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                All ({products.length})
              </button>
              {subcategorySlugs.map((subSlug) => {
                const displayName = subcategoryMap.get(subSlug) ?? subSlug;
                return (
                  <button
                    key={subSlug}
                    type="button"
                    onClick={() => handleSubcategoryClick(subSlug)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
                      selectedSubcategory === subSlug
                        ? "bg-amber-500 text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {displayName} ({subcategoryCounts[subSlug] || 0})
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="lg:hidden mb-4">
          <button
            type="button"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="w-full flex items-center justify-between gap-3 bg-white px-4 py-3 rounded-xl shadow-sm border border-gray-200 text-gray-700"
          >
            <div className="flex items-center gap-2">
              <FiSliders className="w-4 h-4 text-amber-500" />
              <span className="font-medium text-sm">Filters</span>
            </div>
            {isSidebarOpen ? (
              <FiChevronUp className="w-4 h-4" />
            ) : (
              <FiChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          <div
            className={`lg:w-64 flex-shrink-0 ${
              isSidebarOpen ? "block" : "hidden lg:block"
            }`}
          >
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden sticky top-24">
              <div className="p-4 border-b border-gray-100">
                <h3 className="font-semibold text-gray-800 text-sm flex items-center gap-2">
                  <FiGrid className="w-4 h-4 text-amber-500" />
                  Categories
                </h3>
              </div>
              <div className="p-2 space-y-1 max-h-[300px] overflow-y-auto">
                {allCategories.map((cat) => {
                  const active = currentCategory.slug === cat.slug;
                  return (
                    <button
                      key={cat._id}
                      type="button"
                      onClick={() => {
                        navigate(`/category/${cat.slug}`);
                        setIsSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition ${
                        active
                          ? "bg-amber-50 text-amber-700 font-medium"
                          : "text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      <span className="text-sm">{cat.name}</span>
                      {active && <FiCheckCircle className="w-3.5 h-3.5 ml-auto text-amber-500" />}
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-gray-100 p-4">
                <h4 className="font-medium text-gray-800 text-sm mb-3 flex items-center gap-2">
                  <FiTag className="w-4 h-4 text-amber-500" />
                  Price Range
                </h4>
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={priceRange[0]}
                      onChange={(e) =>
                        setPriceRange([Number(e.target.value) || 0, priceRange[1]])
                      }
                      className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      value={priceRange[1]}
                      onChange={(e) =>
                        setPriceRange([priceRange[0], Number(e.target.value) || 100000])
                      }
                      className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setPriceRange([0, 100000])}
                    className="text-xs text-amber-600 hover:underline font-medium"
                  >
                    Reset
                  </button>
                </div>
              </div>

              <div className="border-t border-gray-100 p-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="w-4 h-4 text-amber-600 rounded focus:ring-amber-500"
                  />
                  <span className="text-sm text-gray-700">In Stock Only</span>
                </label>
              </div>

              <div className="border-t border-gray-100 p-4 bg-gray-50">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="w-full text-center text-sm text-amber-600 hover:text-amber-700 font-medium transition"
                >
                  Reset All Filters
                </button>
              </div>
            </div>
          </div>

          <div className="flex-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="flex bg-gray-100 rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className={`p-1.5 rounded-lg transition ${
                      viewMode === "grid" ? "bg-white shadow-sm text-amber-600" : "text-gray-400"
                    }`}
                  >
                    <FiGrid className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    className={`p-1.5 rounded-lg transition ${
                      viewMode === "list" ? "bg-white shadow-sm text-amber-600" : "text-gray-400"
                    }`}
                  >
                    <FiList className="w-4 h-4" />
                  </button>
                </div>
                <span className="text-sm text-gray-500 hidden sm:block">
                  <span className="font-medium text-gray-700">{sortedProducts.length}</span> items
                </span>
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
              >
                <option value="default">Sort: Default</option>
                <option value="price-low-high">Price: Low → High</option>
                <option value="price-high-low">Price: High → Low</option>
                <option value="name-az">Name: A → Z</option>
                <option value="name-za">Name: Z → A</option>
              </select>
            </div>

            {sortedProducts.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
                <div className="text-5xl mb-4">🛒</div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">No Products Found</h3>
                <p className="text-gray-500 mb-4">Try adjusting your filters or search.</p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-2 rounded-lg font-medium transition"
                >
                  Reset Filters
                </button>
              </div>
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {sortedProducts.map((product) => {
                  const sellingPrice = getSellingPrice(product);
                  const mrp = getMrp(product);
                  // const discount =
                    mrp && mrp > sellingPrice ? Math.round(((mrp - sellingPrice) / mrp) * 100) : 0;
                  const imageUrl = getProductImage(product);
                  let catName = "Product";
                  if (
                    typeof product.category === "object" &&
                    product.category !== null &&
                    "name" in product.category
                  ) {
                    catName = product.category.name;
                  }
                  const subSlug = product.subcategory ? slugify(product.subcategory) : "";

                  return (
                    <div
                      key={product._id}
                      className="bg-white rounded-xl shadow-sm hover:shadow-md transition border border-gray-100 flex flex-col overflow-hidden"
                    >
                      <Link
                        to={`/product/${product.slug}`}
                        className="block relative h-48 bg-gray-50 overflow-hidden"
                      >
                        <img
                          src={imageUrl}
                          alt={product.name}
                          loading="lazy"
                          className="w-full h-full object-contain p-3 hover:scale-105 transition duration-300"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                              "https://via.placeholder.com/400x400?text=No+Image";
                          }}
                        />
                        {/* {discount > 0 && (
                          <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                            {discount}% OFF
                          </span>
                        )} */}
                        {product.stock === 0 && (
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <span className="bg-white/90 text-red-600 text-xs font-bold px-3 py-1 rounded-full">
                              Out of Stock
                            </span>
                          </div>
                        )}
                        {product.subcategory && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleSubcategoryClick(subSlug);
                            }}
                            className="absolute bottom-2 left-2 bg-black/70 hover:bg-amber-600 text-white text-[10px] px-2 py-0.5 rounded-full transition cursor-pointer"
                          >
                            {product.subcategory}
                          </button>
                        )}
                      </Link>
                      <div className="p-3 flex flex-col flex-1">
                        <Link to={`/product/${product.slug}`} className="block">
                          <p className="text-[10px] text-gray-400 uppercase tracking-wider">
                            {catName}
                          </p>
                          <h3 className="text-sm font-semibold text-gray-800 line-clamp-2 min-h-[40px] leading-tight hover:text-amber-600 transition">
                            {product.name}
                          </h3>
                        </Link>
                        <div className="mt-1.5 flex items-center gap-1.5">
                          <span className="text-sm font-bold text-amber-600">
                            ₹{sellingPrice.toLocaleString("en-IN")}
                          </span>
                          {mrp && mrp > sellingPrice && (
                            <span className="text-[10px] text-gray-400 line-through">
                              ₹{mrp.toLocaleString("en-IN")}
                            </span>
                          )}
                        </div>
                        <div className="mt-2 flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleAddToCart(product)}
                            disabled={product.stock <= 0}
                            className={`flex-1 py-1.5 rounded-md flex items-center justify-center gap-1 text-xs font-medium transition ${
                              product.stock > 0
                                ? "bg-black hover:bg-gray-800 text-white"
                                : "bg-gray-200 text-gray-400 cursor-not-allowed"
                            }`}
                          >
                            <FiShoppingCart className="w-3.5 h-3.5" />
                            Cart
                          </button>
                          <button
                            type="button"
                            onClick={() => handleBuyNow(product)}
                            disabled={product.stock <= 0}
                            className={`flex-1 py-1.5 rounded-md flex items-center justify-center gap-1 text-xs font-medium transition ${
                              product.stock > 0
                                ? "bg-amber-600 hover:bg-amber-700 text-white"
                                : "bg-gray-200 text-gray-400 cursor-not-allowed"
                            }`}
                          >
                            <FiArrowRight className="w-3.5 h-3.5" />
                            Buy
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-3">
                {sortedProducts.map((product) => {
                  const sellingPrice = getSellingPrice(product);
                  const mrp = getMrp(product);
                  const discount =
                    mrp && mrp > sellingPrice ? Math.round(((mrp - sellingPrice) / mrp) * 100) : 0;
                  const imageUrl = getProductImage(product);
                  let catName = "Product";
                  if (
                    typeof product.category === "object" &&
                    product.category !== null &&
                    "name" in product.category
                  ) {
                    catName = product.category.name;
                  }
                  const subSlug = product.subcategory ? slugify(product.subcategory) : "";

                  return (
                    <div
                      key={product._id}
                      className="bg-white rounded-xl shadow-sm hover:shadow-md transition border border-gray-100 p-4 flex flex-col sm:flex-row gap-4 items-center"
                    >
                      <Link
                        to={`/product/${product.slug}`}
                        className="w-full sm:w-28 h-28 bg-gray-50 rounded-lg overflow-hidden flex-shrink-0"
                      >
                        <img
                          src={imageUrl}
                          alt={product.name}
                          loading="lazy"
                          className="w-full h-full object-contain p-2"
                        />
                      </Link>
                      <div className="flex-1 w-full">
                        <Link to={`/product/${product.slug}`}>
                          <p className="text-xs text-gray-400 uppercase tracking-wider">
                            {catName}
                          </p>
                          <h3 className="font-semibold text-gray-800 hover:text-amber-600 transition">
                            {product.name}
                          </h3>
                        </Link>
                        <p className="text-sm text-gray-500 line-clamp-1 mt-1">
                          {product.description}
                        </p>
                        <div className="flex flex-wrap items-center justify-between mt-2">
                          <div className="flex items-center gap-2">
                            <span className="text-lg font-bold text-amber-600">
                              ₹{sellingPrice.toLocaleString("en-IN")}
                            </span>
                            {mrp && mrp > sellingPrice && (
                              <span className="text-xs text-gray-400 line-through">
                                ₹{mrp.toLocaleString("en-IN")}
                              </span>
                            )}
                            {discount > 0 && (
                              <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                                {discount}% OFF
                              </span>
                            )}
                          </div>
                          <div className="flex gap-1.5 mt-2 sm:mt-0">
                            <button
                              type="button"
                              onClick={() => handleAddToCart(product)}
                              disabled={product.stock <= 0}
                              className={`px-4 py-1.5 rounded-lg flex items-center gap-1 text-xs font-medium transition ${
                                product.stock > 0
                                  ? "bg-black hover:bg-gray-800 text-white"
                                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
                              }`}
                            >
                              <FiShoppingCart className="w-3.5 h-3.5" />
                              Cart
                            </button>
                            <button
                              type="button"
                              onClick={() => handleBuyNow(product)}
                              disabled={product.stock <= 0}
                              className={`px-4 py-1.5 rounded-lg flex items-center gap-1 text-xs font-medium transition ${
                                product.stock > 0
                                  ? "bg-amber-600 hover:bg-amber-700 text-white"
                                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
                              }`}
                            >
                              Buy
                            </button>
                          </div>
                        </div>
                        {product.subcategory && (
                          <button
                            type="button"
                            onClick={() => handleSubcategoryClick(subSlug)}
                            className="mt-1 text-xs text-amber-600 hover:underline font-medium"
                          >
                            {product.subcategory}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}