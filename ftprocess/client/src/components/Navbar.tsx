// import React, { useState, useEffect, useRef } from "react";
// import ReactDOM from "react-dom";
// import { Link, useLocation, useNavigate } from "react-router-dom";
// import { useCart } from "../context/CartContext";
// import { useAuth } from "../context/AuthContext";
// import logo from '../assets/FINAL LOGO FOR BRAND REGISTER-Picsart-BackgroundRemover.png';
// import apiClient, { BASE_URL } from "../api/apiClient";
// import SearchBar from "./SearchBar";

// interface Subcategory {
//   _id?: string;
//   name: string;
//   slug: string;
//   isActive?: boolean;
// }

// interface Category {
//   _id: string;
//   name: string;
//   slug: string;
//   isActive: boolean;
//   subcategories?: Subcategory[];
// }

// const Navbar: React.FC = () => {
//   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
//   const [expandedMobileCatId, setExpandedMobileCatId] = useState<string | null>(null);
//   const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
//   const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
//   const [scrolled, setScrolled] = useState(false);
//   const [userDropdownOpen, setUserDropdownOpen] = useState(false);
//   const [categories, setCategories] = useState<Category[]>([]);
//   const [loadingCategories, setLoadingCategories] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   const timeoutRef = useRef<number | null>(null);
//   const navbarRef = useRef<HTMLElement>(null);

//   const location = useLocation();
//   const navigate = useNavigate();

//   const { user, logout, isAuthenticated } = useAuth();
//   const { getCartCount } = useCart();
//   const cartCount = getCartCount();

//   const profileImage = user?.profileImage || null;

//   // Fetch categories
//   useEffect(() => {
//     const fetchCategories = async () => {
//       try {
//         setLoadingCategories(true);
//         setError(null);
//         let categoriesData = null;

//         try {
//           const response = await apiClient.get('/categories');
//           categoriesData = response.data;
//         } catch (err) {
//           console.log('Primary categories endpoint failed:', err);
//         }

//         if (!categoriesData) {
//           try {
//             const response = await apiClient.get('/api/categories');
//             categoriesData = response.data;
//           } catch (err) {
//             console.log('Fallback categories endpoint failed:', err);
//           }
//         }

//         if (!categoriesData) {
//           try {
//             const response = await fetch(`${BASE_URL}/categories`);
//             if (response.ok) categoriesData = await response.json();
//           } catch (err) {
//             console.log('Direct fetch categories failed:', err);
//           }
//         }

//         if (categoriesData) {
//           let categoriesArray: Category[] = [];
//           if (Array.isArray(categoriesData)) categoriesArray = categoriesData;
//           else if (categoriesData.data && Array.isArray(categoriesData.data)) categoriesArray = categoriesData.data;
//           else if (categoriesData.categories && Array.isArray(categoriesData.categories)) categoriesArray = categoriesData.categories;
          
//           const activeCategories = categoriesArray.filter((cat: Category) => cat.isActive === true);
//           setCategories(activeCategories);
//         } else {
//           setCategories([]);
//           setError('Unable to load categories');
//         }
//       } catch (error) {
//         console.error("Error fetching categories:", error);
//         setCategories([]);
//         setError('Failed to load categories');
//       } finally {
//         setLoadingCategories(false);
//       }
//     };
//     fetchCategories();
//   }, []);

//   // Lock body scroll when mobile drawer is open
//   useEffect(() => {
//     if (mobileMenuOpen) {
//       document.body.style.overflow = "hidden";
//     } else {
//       document.body.style.overflow = "";
//     }
//     return () => {
//       document.body.style.overflow = "";
//     };
//   }, [mobileMenuOpen]);

//   useEffect(() => {
//     const handleScroll = () => setScrolled(window.scrollY > 15);
//     window.addEventListener('scroll', handleScroll);
//     return () => window.removeEventListener('scroll', handleScroll);
//   }, []);

//   useEffect(() => {
//     const handleClickOutside = (event: MouseEvent) => {
//       const target = event.target as HTMLElement;
//       if (!target.closest('.user-dropdown')) setUserDropdownOpen(false);
//       if (!target.closest('.more-dropdown')) setMoreDropdownOpen(false);
//       if (!target.closest('.category-nav') && !target.closest('.mega-dropdown')) setActiveCategoryId(null);
//     };
//     document.addEventListener('click', handleClickOutside);
//     return () => document.removeEventListener('click', handleClickOutside);
//   }, []);

//   const handleLogout = () => {
//     logout();
//     setUserDropdownOpen(false);
//     setMobileMenuOpen(false);
//   };

//   const getInitials = () => {
//     if (!user?.fullName && !user?.name) return "U";
//     const name = user?.fullName || user?.name || "User";
//     return name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2);
//   };

//   const handleCategoryClick = (slug: string) => {
//     setActiveCategoryId(null);
//     setMoreDropdownOpen(false);
//     setMobileMenuOpen(false);
//     navigate(`/category/${slug}`);
//   };

//   const handleSubcategoryClick = (slug: string) => {
//     setActiveCategoryId(null);
//     setMoreDropdownOpen(false);
//     setMobileMenuOpen(false);
//     navigate(`/category/${slug}`);
//   };

//   const handleMouseEnter = (categoryId: string) => {
//     if (timeoutRef.current) clearTimeout(timeoutRef.current);
//     setMoreDropdownOpen(false);
//     setActiveCategoryId(categoryId);
//   };

//   const handleMouseLeave = () => {
//     timeoutRef.current = window.setTimeout(() => {
//       setActiveCategoryId(null);
//     }, 220);
//   };

//   const getMegaMenuPosition = () => {
//     const rect = navbarRef.current?.getBoundingClientRect();
//     if (!rect) return { top: 0 };
//     return { top: rect.bottom };
//   };

//   const MAX_VISIBLE_CATEGORIES = 6;
//   const visibleCategories = categories.slice(0, MAX_VISIBLE_CATEGORIES);
//   const extraCategories = categories.slice(MAX_VISIBLE_CATEGORIES);

//   const activeCategory = categories.find(cat => cat._id === activeCategoryId);

//   return (
//     <>
//       {/* ===== COMPACT NAVBAR: CATEGORIES PULLED TIGHTLY UP TO SEARCH BAR & LOGO ===== */}
//       <nav
//         ref={navbarRef}
//         className={`fixed top-0 left-0 right-0 w-full z-[9999] transition-all duration-300 ${
//           scrolled
//             ? "bg-gradient-to-r from-[#FFF7ED]/95 via-[#FFFBF5]/95 to-[#FFF1F2]/95 backdrop-blur-xl shadow-[0_10px_35px_rgba(234,88,12,0.10)]"
//             : "bg-gradient-to-r from-[#FFF7ED] via-[#FFFBF5] to-[#FFF1F2] shadow-[0_4px_20px_rgba(234,88,12,0.06)]"
//         }`}
//       >
//         {/* ROW 1: LOGO IN LEFT CORNER + SEARCH BAR + ACTION ICONS (TIGHT HEIGHT) */}
//         <div className="w-full pl-2 sm:pl-4 lg:pl-6 pr-3 sm:pr-6 lg:pr-8 pt-1.5 pb-0.5">
//           <div className="flex items-center justify-between h-13 md:h-14 gap-2 sm:gap-4">
            
//             {/* BRAND LOGO (LEFT CORNER) */}
//             <Link
//               to="/"
//               className="flex items-center gap-2 group flex-shrink-0 focus:outline-none mr-auto md:mr-0"
//             >
//               <img
//                 src={logo}
//                 alt="Kalashree Homz"
//                 className="h-10 sm:h-12 md:h-13 w-auto object-contain object-left transition-transform duration-300 group-hover:scale-105"
//               />
//               <div className="hidden sm:flex flex-col">
//                 <span className="text-base md:text-lg lg:text-xl font-extrabold tracking-tight bg-gradient-to-r from-orange-600 via-pink-600 to-purple-600 bg-clip-text text-transparent leading-none">
//                   Kalashree Homz
//                 </span>
//                 <span className="text-[9px] font-semibold tracking-[0.15em] uppercase text-amber-800/60 mt-0.5">
//                   Artisanal Home & Decor
//                 </span>
//               </div>
//             </Link>

//             {/* SEARCH BAR (TOP ROW) */}
//             <div className="flex-1 min-w-0 max-w-2xl mx-1 sm:mx-4 lg:mx-8">
//               <SearchBar />
//             </div>

//             {/* RIGHT ACTION ICONS */}
//             <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
              
//               {/* Wishlist */}
//               <Link
//                 to="/wishlist"
//                 aria-label="Wishlist"
//                 className="relative p-2 text-stone-700 hover:text-rose-600 bg-white/80 hover:bg-rose-50 rounded-full shadow-2xs transition-all duration-200 group"
//               >
//                 <svg
//                   className="w-4 h-4 md:w-5 md:h-5 transition-transform duration-200 group-hover:scale-110"
//                   fill="none"
//                   stroke="currentColor"
//                   viewBox="0 0 24 24"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={1.9}
//                     d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
//                   />
//                 </svg>
//               </Link>

//               {/* Cart */}
//               <Link
//                 to="/cart"
//                 aria-label="Cart"
//                 className="relative p-2 text-stone-700 hover:text-orange-600 bg-white/80 hover:bg-orange-50 rounded-full shadow-2xs transition-all duration-200 group"
//               >
//                 <svg
//                   className="w-4 h-4 md:w-5 md:h-5 transition-transform duration-200 group-hover:scale-110"
//                   fill="none"
//                   stroke="currentColor"
//                   viewBox="0 0 24 24"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={1.9}
//                     d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
//                   />
//                 </svg>
//                 {cartCount > 0 && (
//                   <span className="absolute -top-0.5 -right-0.5 bg-gradient-to-r from-orange-500 to-rose-500 text-white text-[10px] font-bold rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center shadow-sm">
//                     {cartCount}
//                   </span>
//                 )}
//               </Link>

//               {/* Account Dropdown / Login Button */}
//               {isAuthenticated ? (
//                 <div className="relative user-dropdown flex-shrink-0">
//                   <button
//                     onClick={() => setUserDropdownOpen(!userDropdownOpen)}
//                     className="flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full bg-white/85 hover:bg-orange-50 shadow-2xs transition-all duration-200"
//                   >
//                     <div className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-500 to-rose-500 flex items-center justify-center text-white text-xs font-bold overflow-hidden shadow-sm">
//                       {profileImage ? (
//                         <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
//                       ) : (
//                         getInitials()
//                       )}
//                     </div>
//                     <span className="hidden lg:block text-xs font-semibold text-stone-800 max-w-[85px] truncate">
//                       {(user?.fullName || user?.name)?.split(" ")[0] || "Account"}
//                     </span>
//                     <svg
//                       className={`w-3.5 h-3.5 text-stone-500 transition-transform duration-200 ${
//                         userDropdownOpen ? "rotate-180 text-orange-600" : ""
//                       }`}
//                       fill="none"
//                       stroke="currentColor"
//                       viewBox="0 0 24 24"
//                     >
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 9l-7 7-7-7" />
//                     </svg>
//                   </button>

//                   {userDropdownOpen && (
//                     <div className="absolute right-0 mt-2 w-60 bg-[#FFFDF9] rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.14)] overflow-hidden z-[10000] animate-fadeIn">
//                       <div className="px-4 py-3 bg-gradient-to-r from-orange-100/70 to-rose-100/50 flex items-center gap-3">
//                         <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-500 to-rose-500 flex items-center justify-center text-white font-bold overflow-hidden shadow-sm flex-shrink-0">
//                           {profileImage ? (
//                             <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
//                           ) : (
//                             <span className="text-sm">{getInitials()}</span>
//                           )}
//                         </div>
//                         <div className="min-w-0 flex-1">
//                           <p className="font-bold text-stone-900 text-sm truncate">
//                             {user?.fullName || user?.name}
//                           </p>
//                           <p className="text-xs text-stone-500 truncate">{user?.email}</p>
//                         </div>
//                       </div>

//                       <div className="p-2 space-y-0.5">
//                         <Link
//                           to="/profile"
//                           onClick={() => setUserDropdownOpen(false)}
//                           className="flex items-center gap-3 px-3 py-2 text-stone-700 hover:bg-orange-50 hover:text-orange-600 rounded-xl transition-colors text-sm font-medium"
//                         >
//                           <svg className="w-4 h-4 text-orange-500/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
//                           </svg>
//                           My Profile
//                         </Link>
//                         <Link
//                           to="/order-success"
//                           onClick={() => setUserDropdownOpen(false)}
//                           className="flex items-center gap-3 px-3 py-2 text-stone-700 hover:bg-orange-50 hover:text-orange-600 rounded-xl transition-colors text-sm font-medium"
//                         >
//                           <svg className="w-4 h-4 text-orange-500/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
//                           </svg>
//                           My Orders
//                         </Link>
//                         <Link
//                           to="/wishlist"
//                           onClick={() => setUserDropdownOpen(false)}
//                           className="flex items-center gap-3 px-3 py-2 text-stone-700 hover:bg-orange-50 hover:text-orange-600 rounded-xl transition-colors text-sm font-medium"
//                         >
//                           <svg className="w-4 h-4 text-orange-500/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
//                           </svg>
//                           Wishlist
//                         </Link>

//                         <div className="pt-1 mt-1">
//                           <button
//                             onClick={handleLogout}
//                             className="flex items-center gap-3 px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-xl transition-colors w-full text-left text-sm font-semibold"
//                           >
//                             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
//                             </svg>
//                             Logout
//                           </button>
//                         </div>
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               ) : (
//                 <Link
//                   to="/login"
//                   className="hidden sm:inline-flex items-center px-4 py-1.5 text-xs md:text-sm font-bold text-white bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 rounded-full shadow-sm hover:shadow transition-all duration-200 flex-shrink-0"
//                 >
//                   Login
//                 </Link>
//               )}

//               {/* Mobile Menu Button */}
//               <button
//                 onClick={() => setMobileMenuOpen(true)}
//                 aria-label="Open menu"
//                 className="md:hidden p-2 text-stone-700 hover:text-orange-600 bg-white/85 hover:bg-orange-50 rounded-full shadow-2xs transition-colors"
//               >
//                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M4 6h16M4 12h16M4 18h16" />
//                 </svg>
//               </button>
//             </div>
//           </div>
//         </div>

//         {/* ROW 2: CATEGORIES PULLED RIGHT UP CLOSE TO SEARCH BAR (TIGHT VERTICAL SPACING) */}
//         <div className="hidden md:block pb-1.5 pt-0 -mt-0.5">
//           <div className="w-full px-4 sm:px-6 lg:px-8">
//             <div className="flex items-center justify-center flex-nowrap gap-1 lg:gap-1.5 category-nav">
//               {loadingCategories ? (
//                 <div className="flex items-center gap-1.5 py-0.5">
//                   {[1, 2, 3, 4, 5, 6].map((n) => (
//                     <div key={n} className="h-7 w-22 bg-orange-200/40 rounded-full animate-pulse" />
//                   ))}
//                 </div>
//               ) : error ? (
//                 <span className="text-xs font-medium text-rose-500 py-0.5">{error}</span>
//               ) : categories.length > 0 ? (
//                 <>
//                   {visibleCategories.map((category) => {
//                     const isCurrentRoute = location.pathname.includes(`/category/${category.slug}`);
//                     const isHovered = activeCategoryId === category._id;
//                     const hasSubcategories = category.subcategories && category.subcategories.length > 0;

//                     return (
//                       <div
//                         key={category._id}
//                         className="relative flex-shrink-0"
//                         onMouseEnter={() => handleMouseEnter(category._id)}
//                         onMouseLeave={handleMouseLeave}
//                       >
//                         <button
//                           onClick={() => handleCategoryClick(category.slug)}
//                           className={`group flex items-center gap-1 px-3 py-1 text-[12.5px] font-semibold rounded-full transition-all duration-200 whitespace-nowrap ${
//                             isCurrentRoute || isHovered
//                               ? "bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-xs"
//                               : "bg-white/80 text-stone-700 hover:bg-orange-500/10 hover:text-orange-700"
//                           }`}
//                         >
//                           <span>{category.name}</span>
//                           {hasSubcategories && (
//                             <svg
//                               className={`w-3 h-3 transition-transform duration-200 ${
//                                 isHovered ? "rotate-180 text-white" : "text-stone-400 group-hover:text-orange-600"
//                               }`}
//                               fill="none"
//                               stroke="currentColor"
//                               viewBox="0 0 24 24"
//                             >
//                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 9l-7 7-7-7" />
//                             </svg>
//                           )}
//                         </button>
//                       </div>
//                     );
//                   })}

//                   {/* "More" Dropdown Right Beside Categories on Same Line */}
//                   {extraCategories.length > 0 && (
//                     <div
//                       className="relative more-dropdown flex-shrink-0"
//                       onMouseEnter={() => {
//                         setActiveCategoryId(null);
//                         setMoreDropdownOpen(true);
//                       }}
//                       onMouseLeave={() => setMoreDropdownOpen(false)}
//                     >
//                       <button
//                         onClick={() => setMoreDropdownOpen(!moreDropdownOpen)}
//                         className={`flex items-center gap-1 px-3 py-1 text-[12.5px] font-semibold rounded-full transition-all duration-200 whitespace-nowrap ${
//                           moreDropdownOpen
//                             ? "bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-xs"
//                             : "bg-white/80 text-stone-700 hover:bg-orange-500/10 hover:text-orange-700"
//                         }`}
//                       >
//                         <span>More</span>
//                         <svg
//                           className={`w-3 h-3 transition-transform duration-200 ${
//                             moreDropdownOpen ? "rotate-180 text-white" : "text-stone-400"
//                           }`}
//                           fill="none"
//                           stroke="currentColor"
//                           viewBox="0 0 24 24"
//                         >
//                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 9l-7 7-7-7" />
//                         </svg>
//                       </button>

//                       {moreDropdownOpen && (
//                         <div className="absolute right-0 mt-1.5 w-60 bg-[#FFFDF9] rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.14)] py-2 z-[10000] animate-fadeIn">
//                           {extraCategories.map((extraCat) => (
//                             <button
//                               key={extraCat._id}
//                               onClick={() => handleCategoryClick(extraCat.slug)}
//                               className="w-full flex items-center justify-between px-4 py-2 text-sm font-medium text-stone-700 hover:bg-orange-50 hover:text-orange-600 transition-colors text-left"
//                             >
//                               <span className="truncate">{extraCat.name}</span>
//                               {extraCat.subcategories && extraCat.subcategories.length > 0 && (
//                                 <span className="text-xs text-stone-400">
//                                   {extraCat.subcategories.length}
//                                 </span>
//                               )}
//                             </button>
//                           ))}
//                         </div>
//                       )}
//                     </div>
//                   )}
//                 </>
//               ) : (
//                 <div className="text-xs text-stone-400 py-0.5">No categories available</div>
//               )}
//             </div>
//           </div>
//         </div>
//       </nav>

//       {/* ===== WARM CREAM MEGA MENU PORTAL ===== */}
//       {activeCategoryId &&
//         activeCategory &&
//         activeCategory.subcategories &&
//         activeCategory.subcategories.length > 0 &&
//         ReactDOM.createPortal(
//           <div
//             className="fixed left-0 right-0 w-full bg-gradient-to-b from-[#FFFBF5]/98 to-[#FFF7ED]/98 backdrop-blur-xl shadow-[0_25px_50px_-12px_rgba(0,0,0,0.15)] z-[9998] mega-dropdown animate-slideDown"
//             style={{
//               top: getMegaMenuPosition().top,
//               maxHeight: '78vh',
//               overflowY: 'auto',
//             }}
//             onMouseEnter={() => handleMouseEnter(activeCategoryId)}
//             onMouseLeave={handleMouseLeave}
//           >
//             <div className="max-w-7xl mx-auto px-6 lg:px-8 py-7">
//               <div className="flex items-center justify-between mb-5">
//                 <div>
//                   <span className="text-[11px] font-bold uppercase tracking-widest text-orange-600">
//                     Curated Collection
//                   </span>
//                   <h3 className="text-xl font-extrabold text-stone-900 mt-0.5">
//                     {activeCategory.name}
//                   </h3>
//                 </div>
//                 <button
//                   onClick={() => handleCategoryClick(activeCategory.slug)}
//                   className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 hover:text-white bg-white hover:bg-orange-500 px-4 py-2 rounded-full shadow-xs transition-all duration-200"
//                 >
//                   <span>Explore All {activeCategory.name}</span>
//                   <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
//                   </svg>
//                 </button>
//               </div>

//               <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5">
//                 {activeCategory.subcategories.map((sub) => (
//                   <button
//                     key={sub._id || sub.slug}
//                     onClick={() => handleSubcategoryClick(sub.slug)}
//                     className="group flex items-center justify-between text-left px-4 py-2.5 text-sm font-medium text-stone-700 hover:text-orange-600 bg-white/80 hover:bg-orange-50 rounded-xl shadow-2xs transition-all duration-150"
//                   >
//                     <span className="truncate">{sub.name}</span>
//                     <svg
//                       className="w-3.5 h-3.5 text-orange-500 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 flex-shrink-0"
//                       fill="none"
//                       stroke="currentColor"
//                       viewBox="0 0 24 24"
//                     >
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
//                     </svg>
//                   </button>
//                 ))}
//               </div>
//             </div>
//           </div>,
//           document.body
//         )}

//       {/* ===== MOBILE SLIDE-OVER DRAWER ===== */}
//       {mobileMenuOpen && (
//         <div className="fixed inset-0 z-[10002] md:hidden flex justify-end">
//           <div
//             className="fixed inset-0 bg-black/45 backdrop-blur-xs transition-opacity"
//             onClick={() => setMobileMenuOpen(false)}
//           />

//           <div className="relative w-[85%] max-w-sm bg-gradient-to-b from-[#FFFBF5] to-[#FFF7ED] h-full shadow-2xl flex flex-col z-10 animate-slideLeft">
//             <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-orange-100/60 to-rose-100/40">
//               <div className="flex items-center gap-2.5">
//                 <img src={logo} alt="Kalashree Homz" className="h-9 w-auto object-contain" />
//                 <span className="font-extrabold text-base bg-gradient-to-r from-orange-600 to-rose-600 bg-clip-text text-transparent">
//                   Kalashree Homz
//                 </span>
//               </div>
//               <button
//                 onClick={() => setMobileMenuOpen(false)}
//                 aria-label="Close menu"
//                 className="p-2 text-stone-600 hover:text-stone-900 bg-white/80 rounded-full transition-colors"
//               >
//                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//                 </svg>
//               </button>
//             </div>

//             {isAuthenticated ? (
//               <div className="px-5 py-3.5 bg-white/60 flex items-center gap-3">
//                 <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-rose-500 flex items-center justify-center text-white font-bold overflow-hidden shadow-sm">
//                   {profileImage ? (
//                     <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
//                   ) : (
//                     getInitials()
//                   )}
//                 </div>
//                 <div className="min-w-0 flex-1">
//                   <p className="font-bold text-stone-900 text-sm truncate">{user?.fullName || user?.name}</p>
//                   <p className="text-xs text-stone-500 truncate">{user?.email}</p>
//                 </div>
//               </div>
//             ) : (
//               <div className="px-4 pt-4 pb-2">
//                 <Link
//                   to="/login"
//                   onClick={() => setMobileMenuOpen(false)}
//                   className="flex items-center justify-center w-full py-2.5 px-4 text-sm font-bold text-white bg-gradient-to-r from-orange-500 to-rose-500 rounded-full shadow-sm"
//                 >
//                   Sign In / Register
//                 </Link>
//               </div>
//             )}

//             <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
//               <p className="px-2 pt-1 pb-1 text-[11px] font-bold uppercase tracking-wider text-amber-800/60">
//                 Categories
//               </p>

//               {loadingCategories ? (
//                 <div className="space-y-2.5 px-2">
//                   {[1, 2, 3, 4, 5].map((n) => (
//                     <div key={n} className="h-10 bg-orange-200/30 rounded-xl animate-pulse" />
//                   ))}
//                 </div>
//               ) : categories.length > 0 ? (
//                 categories.map((category) => {
//                   const hasSubs = category.subcategories && category.subcategories.length > 0;
//                   const isExpanded = expandedMobileCatId === category._id;

//                   return (
//                     <div key={category._id} className="rounded-xl overflow-hidden bg-white/80 shadow-2xs">
//                       <div className="flex items-center justify-between hover:bg-orange-50/70 transition-colors">
//                         <button
//                           onClick={() => handleCategoryClick(category.slug)}
//                           className="flex-1 text-left px-4 py-3 text-sm font-bold text-stone-800"
//                         >
//                           {category.name}
//                         </button>
//                         {hasSubs && (
//                           <button
//                             onClick={() =>
//                               setExpandedMobileCatId(isExpanded ? null : category._id)
//                             }
//                             aria-label="Toggle subcategories"
//                             className="p-3 text-stone-500 hover:text-orange-600"
//                           >
//                             <svg
//                               className={`w-4 h-4 transition-transform duration-200 ${
//                                 isExpanded ? "rotate-180 text-orange-600" : ""
//                               }`}
//                               fill="none"
//                               stroke="currentColor"
//                               viewBox="0 0 24 24"
//                             >
//                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
//                             </svg>
//                           </button>
//                         )}
//                       </div>

//                       {hasSubs && isExpanded && (
//                         <div className="bg-orange-50/40 px-3 py-2 space-y-1">
//                           {category.subcategories!.map((sub) => (
//                             <button
//                               key={sub._id || sub.slug}
//                               onClick={() => handleSubcategoryClick(sub.slug)}
//                               className="block w-full text-left px-3 py-2 text-xs font-medium text-stone-600 hover:text-orange-600 hover:bg-white rounded-lg transition-colors"
//                             >
//                               {sub.name}
//                             </button>
//                           ))}
//                         </div>
//                       )}
//                     </div>
//                   );
//                 })
//               ) : (
//                 <div className="text-center py-6 text-stone-400 text-sm">No categories available</div>
//               )}

//               {isAuthenticated && (
//                 <div className="pt-4 mt-2 space-y-1">
//                   <p className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-amber-800/60">
//                     My Account
//                   </p>
//                   <Link
//                     to="/profile"
//                     onClick={() => setMobileMenuOpen(false)}
//                     className="block px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-white rounded-xl"
//                   >
//                     My Profile
//                   </Link>
//                   <Link
//                     to="/order-success"
//                     onClick={() => setMobileMenuOpen(false)}
//                     className="block px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-white rounded-xl"
//                   >
//                     My Orders
//                   </Link>
//                   <Link
//                     to="/wishlist"
//                     onClick={() => setMobileMenuOpen(false)}
//                     className="block px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-white rounded-xl"
//                   >
//                     Wishlist
//                   </Link>
//                 </div>
//               )}
//             </div>

//             {isAuthenticated && (
//               <div className="p-4">
//                 <button
//                   onClick={handleLogout}
//                   className="w-full py-2.5 px-4 text-sm font-bold text-rose-600 bg-rose-100/80 hover:bg-rose-200/70 rounded-full transition-colors"
//                 >
//                   Sign Out
//                 </button>
//               </div>
//             )}
//           </div>
//         </div>
//       )}

//       <style>{`
//         @keyframes fadeIn {
//           from { opacity: 0; transform: translateY(-6px); }
//           to { opacity: 1; transform: translateY(0); }
//         }
//         .animate-fadeIn {
//           animation: fadeIn 0.18s ease-out forwards;
//         }
//         @keyframes slideDown {
//           from { opacity: 0; transform: translateY(-8px); }
//           to { opacity: 1; transform: translateY(0); }
//         }
//         .animate-slideDown {
//           animation: slideDown 0.2s ease-out forwards;
//         }
//         @keyframes slideLeft {
//           from { transform: translateX(100%); }
//           to { transform: translateX(0); }
//         }
//         .animate-slideLeft {
//           animation: slideLeft 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
//         }
//       `}</style>
//     </>





















// import React, { useState, useEffect, useRef } from "react";
// import ReactDOM from "react-dom";
// import { Link, useLocation, useNavigate } from "react-router-dom";
// import { useCart } from "../context/CartContext";
// import { useAuth } from "../context/AuthContext";
// import logo from "../assets/FINAL LOGO FOR BRAND REGISTER-Picsart-BackgroundRemover.png";
// import apiClient from "../api/apiClient";
// import SearchBar from "./SearchBar";

// interface Subcategory {
//   _id?: string;
//   name: string;
//   slug: string;
//   isActive?: boolean;
// }

// interface Category {
//   _id: string;
//   name: string;
//   slug: string;
//   isActive: boolean;
//   subcategories?: Subcategory[];
// }

// const Navbar: React.FC = () => {
//   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
//   const [expandedMobileCatId, setExpandedMobileCatId] = useState<string | null>(null);
//   const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
//   const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
//   const [scrolled, setScrolled] = useState(false);
//   const [userDropdownOpen, setUserDropdownOpen] = useState(false);
//   const [categories, setCategories] = useState<Category[]>([]);
//   const [loadingCategories, setLoadingCategories] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   const timeoutRef = useRef<number | null>(null);
//   const navbarRef = useRef<HTMLElement>(null);

//   const location = useLocation();
//   const navigate = useNavigate();

//   const { user, logout, isAuthenticated } = useAuth();
//   const { getCartCount } = useCart();
//   const cartCount = getCartCount();

//   const profileImage = user?.profileImage || null;

//   // Fetch categories once from /categories
//   useEffect(() => {
//     let active = true;

//     const fetchCategories = async () => {
//       try {
//         setLoadingCategories(true);
//         setError(null);

//         const response = await apiClient.get("/categories");
//         if (!active) return;

//         const categoriesData = response.data;
//         let categoriesArray: Category[] = [];
//         if (Array.isArray(categoriesData)) categoriesArray = categoriesData;
//         else if (categoriesData?.data && Array.isArray(categoriesData.data)) {
//           categoriesArray = categoriesData.data;
//         } else if (categoriesData?.categories && Array.isArray(categoriesData.categories)) {
//           categoriesArray = categoriesData.categories;
//         }

//         const activeCategories = categoriesArray.filter((cat: Category) => cat.isActive === true);
//         setCategories(activeCategories);
//       } catch (err) {
//         if (!active) return;
//         console.error("Error fetching categories:", err);
//         setCategories([]);
//         setError("Failed to load categories");
//       } finally {
//         if (active) setLoadingCategories(false);
//       }
//     };

//     fetchCategories();
//     return () => {
//       active = false;
//     };
//   }, []);

//   // Lock body scroll when mobile drawer is open
//   useEffect(() => {
//     if (mobileMenuOpen) {
//       document.body.style.overflow = "hidden";
//     } else {
//       document.body.style.overflow = "";
//     }
//     return () => {
//       document.body.style.overflow = "";
//     };
//   }, [mobileMenuOpen]);

//   useEffect(() => {
//     const handleScroll = () => setScrolled(window.scrollY > 15);
//     window.addEventListener("scroll", handleScroll, { passive: true });
//     return () => window.removeEventListener("scroll", handleScroll);
//   }, []);

//   useEffect(() => {
//     const handleClickOutside = (event: MouseEvent) => {
//       const target = event.target as HTMLElement;
//       if (!target.closest(".user-dropdown")) setUserDropdownOpen(false);
//       if (!target.closest(".more-dropdown")) setMoreDropdownOpen(false);
//       if (!target.closest(".category-nav") && !target.closest(".mega-dropdown")) {
//         setActiveCategoryId(null);
//       }
//     };
//     document.addEventListener("click", handleClickOutside);
//     return () => document.removeEventListener("click", handleClickOutside);
//   }, []);

//   const handleLogout = () => {
//     logout();
//     setUserDropdownOpen(false);
//     setMobileMenuOpen(false);
//   };

//   const getInitials = () => {
//     if (!user?.fullName && !user?.name) return "U";
//     const name = user?.fullName || user?.name || "User";
//     return name
//       .split(" ")
//       .map((n: string) => n[0])
//       .join("")
//       .toUpperCase()
//       .slice(0, 2);
//   };

//   const handleCategoryClick = (slug: string) => {
//     setActiveCategoryId(null);
//     setMoreDropdownOpen(false);
//     setMobileMenuOpen(false);
//     navigate(`/category/${slug}`);
//   };

//   const handleSubcategoryClick = (slug: string) => {
//     setActiveCategoryId(null);
//     setMoreDropdownOpen(false);
//     setMobileMenuOpen(false);
//     navigate(`/category/${slug}`);
//   };

//   const handleMouseEnter = (categoryId: string) => {
//     if (timeoutRef.current) clearTimeout(timeoutRef.current);
//     setMoreDropdownOpen(false);
//     setActiveCategoryId(categoryId);
//   };

//   const handleMouseLeave = () => {
//     timeoutRef.current = window.setTimeout(() => {
//       setActiveCategoryId(null);
//     }, 220);
//   };

//   const getMegaMenuPosition = () => {
//     const rect = navbarRef.current?.getBoundingClientRect();
//     if (!rect) return { top: 0 };
//     return { top: rect.bottom };
//   };

//   const MAX_VISIBLE_CATEGORIES = 6;
//   const visibleCategories = categories.slice(0, MAX_VISIBLE_CATEGORIES);
//   const extraCategories = categories.slice(MAX_VISIBLE_CATEGORIES);

//   const activeCategory = categories.find((cat) => cat._id === activeCategoryId);

//   return (
//     <>
//       <nav
//         ref={navbarRef}
//         className={`fixed top-0 left-0 right-0 w-full z-[9999] transition-colors duration-300 ${
//           scrolled
//             ? "bg-gradient-to-r from-[#FFF7ED]/95 via-[#FFFBF5]/95 to-[#FFF1F2]/95 backdrop-blur-xl shadow-[0_10px_35px_rgba(234,88,12,0.10)]"
//             : "bg-gradient-to-r from-[#FFF7ED] via-[#FFFBF5] to-[#FFF1F2] shadow-[0_4px_20px_rgba(234,88,12,0.06)]"
//         }`}
//       >
//         <div className="w-full pl-2 sm:pl-4 lg:pl-6 pr-3 sm:pr-6 lg:pr-8 pt-1.5 pb-0.5">
//           <div className="flex items-center justify-between h-13 md:h-14 gap-2 sm:gap-4">
//             <Link
//               to="/"
//               className="flex items-center gap-2 group flex-shrink-0 focus:outline-none mr-auto md:mr-0"
//             >
//               <img
//                 src={logo}
//                 alt="Kalashree Homz"
//                 width={52}
//                 height={52}
//                 decoding="async"
//                 className="h-10 sm:h-12 md:h-13 w-auto object-contain object-left transition-transform duration-300 group-hover:scale-105"
//               />
//               <div className="hidden sm:flex flex-col">
//                 <span className="text-base md:text-lg lg:text-xl font-extrabold tracking-tight bg-gradient-to-r from-orange-600 via-pink-600 to-purple-600 bg-clip-text text-transparent leading-none">
//                   Kalashree Homz
//                 </span>
//                 <span className="text-[9px] font-semibold tracking-[0.15em] uppercase text-amber-800/60 mt-0.5">
//                   Artisanal Home &amp; Decor
//                 </span>
//               </div>
//             </Link>

//             <div className="flex-1 min-w-0 max-w-2xl mx-1 sm:mx-4 lg:mx-8">
//               <SearchBar />
//             </div>

//             <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
//               <Link
//                 to="/wishlist"
//                 aria-label="Wishlist"
//                 className="relative p-2 text-stone-700 hover:text-rose-600 bg-white/80 hover:bg-rose-50 rounded-full shadow-2xs transition-colors duration-200 group"
//               >
//                 <svg
//                   className="w-4 h-4 md:w-5 md:h-5 transition-transform duration-200 group-hover:scale-110"
//                   fill="none"
//                   stroke="currentColor"
//                   viewBox="0 0 24 24"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={1.9}
//                     d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
//                   />
//                 </svg>
//               </Link>

//               <Link
//                 to="/cart"
//                 aria-label="Cart"
//                 className="relative p-2 text-stone-700 hover:text-orange-600 bg-white/80 hover:bg-orange-50 rounded-full shadow-2xs transition-colors duration-200 group"
//               >
//                 <svg
//                   className="w-4 h-4 md:w-5 md:h-5 transition-transform duration-200 group-hover:scale-110"
//                   fill="none"
//                   stroke="currentColor"
//                   viewBox="0 0 24 24"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={1.9}
//                     d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
//                   />
//                 </svg>
//                 {cartCount > 0 && (
//                   <span className="absolute -top-0.5 -right-0.5 bg-gradient-to-r from-orange-500 to-rose-500 text-white text-[10px] font-bold rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center shadow-sm">
//                     {cartCount}
//                   </span>
//                 )}
//               </Link>

//               {isAuthenticated ? (
//                 <div className="relative user-dropdown flex-shrink-0">
//                   <button
//                     type="button"
//                     onClick={() => setUserDropdownOpen(!userDropdownOpen)}
//                     className="flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full bg-white/85 hover:bg-orange-50 shadow-2xs transition-colors duration-200"
//                   >
//                     <div className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-500 to-rose-500 flex items-center justify-center text-white text-xs font-bold overflow-hidden shadow-sm">
//                       {profileImage ? (
//                         <img
//                           src={profileImage}
//                           alt="Profile"
//                           width={28}
//                           height={28}
//                           decoding="async"
//                           className="w-full h-full object-cover"
//                         />
//                       ) : (
//                         getInitials()
//                       )}
//                     </div>
//                     <span className="hidden lg:block text-xs font-semibold text-stone-800 max-w-[85px] truncate">
//                       {(user?.fullName || user?.name)?.split(" ")[0] || "Account"}
//                     </span>
//                     <svg
//                       className={`w-3.5 h-3.5 text-stone-500 transition-transform duration-200 ${
//                         userDropdownOpen ? "rotate-180 text-orange-600" : ""
//                       }`}
//                       fill="none"
//                       stroke="currentColor"
//                       viewBox="0 0 24 24"
//                     >
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 9l-7 7-7-7" />
//                     </svg>
//                   </button>

//                   {userDropdownOpen && (
//                     <div className="absolute right-0 mt-2 w-60 bg-[#FFFDF9] rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.14)] overflow-hidden z-[10000]">
//                       <div className="px-4 py-3 bg-gradient-to-r from-orange-100/70 to-rose-100/50 flex items-center gap-3">
//                         <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-500 to-rose-500 flex items-center justify-center text-white font-bold overflow-hidden shadow-sm flex-shrink-0">
//                           {profileImage ? (
//                             <img
//                               src={profileImage}
//                               alt="Profile"
//                               width={36}
//                               height={36}
//                               decoding="async"
//                               className="w-full h-full object-cover"
//                             />
//                           ) : (
//                             <span className="text-sm">{getInitials()}</span>
//                           )}
//                         </div>
//                         <div className="min-w-0 flex-1">
//                           <p className="font-bold text-stone-900 text-sm truncate">
//                             {user?.fullName || user?.name}
//                           </p>
//                           <p className="text-xs text-stone-500 truncate">{user?.email}</p>
//                         </div>
//                       </div>

//                       <div className="p-2 space-y-0.5">
//                         <Link
//                           to="/profile"
//                           onClick={() => setUserDropdownOpen(false)}
//                           className="flex items-center gap-3 px-3 py-2 text-stone-700 hover:bg-orange-50 hover:text-orange-600 rounded-xl transition-colors text-sm font-medium"
//                         >
//                           <svg className="w-4 h-4 text-orange-500/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
//                           </svg>
//                           My Profile
//                         </Link>
//                         <Link
//                           to="/order-success"
//                           onClick={() => setUserDropdownOpen(false)}
//                           className="flex items-center gap-3 px-3 py-2 text-stone-700 hover:bg-orange-50 hover:text-orange-600 rounded-xl transition-colors text-sm font-medium"
//                         >
//                           <svg className="w-4 h-4 text-orange-500/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
//                           </svg>
//                           My Orders
//                         </Link>
//                         <Link
//                           to="/wishlist"
//                           onClick={() => setUserDropdownOpen(false)}
//                           className="flex items-center gap-3 px-3 py-2 text-stone-700 hover:bg-orange-50 hover:text-orange-600 rounded-xl transition-colors text-sm font-medium"
//                         >
//                           <svg className="w-4 h-4 text-orange-500/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
//                           </svg>
//                           Wishlist
//                         </Link>

//                         <div className="pt-1 mt-1">
//                           <button
//                             type="button"
//                             onClick={handleLogout}
//                             className="flex items-center gap-3 px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-xl transition-colors w-full text-left text-sm font-semibold"
//                           >
//                             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
//                             </svg>
//                             Logout
//                           </button>
//                         </div>
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               ) : (
//                 <Link
//                   to="/login"
//                   className="hidden sm:inline-flex items-center px-4 py-1.5 text-xs md:text-sm font-bold text-white bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 rounded-full shadow-sm hover:shadow transition-colors duration-200 flex-shrink-0"
//                 >
//                   Login
//                 </Link>
//               )}

//               <button
//                 type="button"
//                 onClick={() => setMobileMenuOpen(true)}
//                 aria-label="Open menu"
//                 className="md:hidden p-2 text-stone-700 hover:text-orange-600 bg-white/85 hover:bg-orange-50 rounded-full shadow-2xs transition-colors"
//               >
//                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M4 6h16M4 12h16M4 18h16" />
//                 </svg>
//               </button>
//             </div>
//           </div>
//         </div>

//         <div className="hidden md:block pb-1.5 pt-0 -mt-0.5">
//           <div className="w-full px-4 sm:px-6 lg:px-8">
//             <div className="flex items-center justify-center flex-nowrap gap-1 lg:gap-1.5 category-nav">
//               {loadingCategories ? (
//                 <div className="flex items-center gap-1.5 py-0.5">
//                   {[1, 2, 3, 4, 5, 6].map((n) => (
//                     <div key={n} className="h-7 w-20 bg-orange-200/40 rounded-full" />
//                   ))}
//                 </div>
//               ) : error ? (
//                 <span className="text-xs font-medium text-rose-500 py-0.5">{error}</span>
//               ) : categories.length > 0 ? (
//                 <>
//                   {visibleCategories.map((category) => {
//                     const isCurrentRoute = location.pathname.includes(`/category/${category.slug}`);
//                     const isHovered = activeCategoryId === category._id;
//                     const hasSubcategories = category.subcategories && category.subcategories.length > 0;

//                     return (
//                       <div
//                         key={category._id}
//                         className="relative flex-shrink-0"
//                         onMouseEnter={() => handleMouseEnter(category._id)}
//                         onMouseLeave={handleMouseLeave}
//                       >
//                         <button
//                           type="button"
//                           onClick={() => handleCategoryClick(category.slug)}
//                           className={`group flex items-center gap-1 px-3 py-1 text-[12.5px] font-semibold rounded-full transition-colors duration-200 whitespace-nowrap ${
//                             isCurrentRoute || isHovered
//                               ? "bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-xs"
//                               : "bg-white/80 text-stone-700 hover:bg-orange-500/10 hover:text-orange-700"
//                           }`}
//                         >
//                           <span>{category.name}</span>
//                           {hasSubcategories && (
//                             <svg
//                               className={`w-3 h-3 transition-transform duration-200 ${
//                                 isHovered ? "rotate-180 text-white" : "text-stone-400 group-hover:text-orange-600"
//                               }`}
//                               fill="none"
//                               stroke="currentColor"
//                               viewBox="0 0 24 24"
//                             >
//                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 9l-7 7-7-7" />
//                             </svg>
//                           )}
//                         </button>
//                       </div>
//                     );
//                   })}

//                   {extraCategories.length > 0 && (
//                     <div
//                       className="relative more-dropdown flex-shrink-0"
//                       onMouseEnter={() => {
//                         setActiveCategoryId(null);
//                         setMoreDropdownOpen(true);
//                       }}
//                       onMouseLeave={() => setMoreDropdownOpen(false)}
//                     >
//                       <button
//                         type="button"
//                         onClick={() => setMoreDropdownOpen(!moreDropdownOpen)}
//                         className={`flex items-center gap-1 px-3 py-1 text-[12.5px] font-semibold rounded-full transition-colors duration-200 whitespace-nowrap ${
//                           moreDropdownOpen
//                             ? "bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-xs"
//                             : "bg-white/80 text-stone-700 hover:bg-orange-500/10 hover:text-orange-700"
//                         }`}
//                       >
//                         <span>More</span>
//                         <svg
//                           className={`w-3 h-3 transition-transform duration-200 ${
//                             moreDropdownOpen ? "rotate-180 text-white" : "text-stone-400"
//                           }`}
//                           fill="none"
//                           stroke="currentColor"
//                           viewBox="0 0 24 24"
//                         >
//                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 9l-7 7-7-7" />
//                         </svg>
//                       </button>

//                       {moreDropdownOpen && (
//                         <div className="absolute right-0 mt-1.5 w-60 bg-[#FFFDF9] rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.14)] py-2 z-[10000]">
//                           {extraCategories.map((extraCat) => (
//                             <button
//                               type="button"
//                               key={extraCat._id}
//                               onClick={() => handleCategoryClick(extraCat.slug)}
//                               className="w-full flex items-center justify-between px-4 py-2 text-sm font-medium text-stone-700 hover:bg-orange-50 hover:text-orange-600 transition-colors text-left"
//                             >
//                               <span className="truncate">{extraCat.name}</span>
//                               {extraCat.subcategories && extraCat.subcategories.length > 0 && (
//                                 <span className="text-xs text-stone-400">
//                                   {extraCat.subcategories.length}
//                                 </span>
//                               )}
//                             </button>
//                           ))}
//                         </div>
//                       )}
//                     </div>
//                   )}
//                 </>
//               ) : (
//                 <div className="text-xs text-stone-400 py-0.5">No categories available</div>
//               )}
//             </div>
//           </div>
//         </div>
//       </nav>

//       {activeCategoryId &&
//         activeCategory &&
//         activeCategory.subcategories &&
//         activeCategory.subcategories.length > 0 &&
//         ReactDOM.createPortal(
//           <div
//             className="fixed left-0 right-0 w-full bg-gradient-to-b from-[#FFFBF5]/98 to-[#FFF7ED]/98 backdrop-blur-xl shadow-[0_25px_50px_-12px_rgba(0,0,0,0.15)] z-[9998] mega-dropdown"
//             style={{
//               top: getMegaMenuPosition().top,
//               maxHeight: "78vh",
//               overflowY: "auto",
//             }}
//             onMouseEnter={() => handleMouseEnter(activeCategoryId)}
//             onMouseLeave={handleMouseLeave}
//           >
//             <div className="max-w-7xl mx-auto px-6 lg:px-8 py-7">
//               <div className="flex items-center justify-between mb-5">
//                 <div>
//                   <span className="text-[11px] font-bold uppercase tracking-widest text-orange-600">
//                     Curated Collection
//                   </span>
//                   <h3 className="text-xl font-extrabold text-stone-900 mt-0.5">
//                     {activeCategory.name}
//                   </h3>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={() => handleCategoryClick(activeCategory.slug)}
//                   className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 hover:text-white bg-white hover:bg-orange-500 px-4 py-2 rounded-full shadow-xs transition-colors duration-200"
//                 >
//                   <span>Explore All {activeCategory.name}</span>
//                   <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
//                   </svg>
//                 </button>
//               </div>

//               <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5">
//                 {activeCategory.subcategories.map((sub) => (
//                   <button
//                     type="button"
//                     key={sub._id || sub.slug}
//                     onClick={() => handleSubcategoryClick(sub.slug)}
//                     className="group flex items-center justify-between text-left px-4 py-2.5 text-sm font-medium text-stone-700 hover:text-orange-600 bg-white/80 hover:bg-orange-50 rounded-xl shadow-2xs transition-colors duration-150"
//                   >
//                     <span className="truncate">{sub.name}</span>
//                     <svg
//                       className="w-3.5 h-3.5 text-orange-500 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex-shrink-0"
//                       fill="none"
//                       stroke="currentColor"
//                       viewBox="0 0 24 24"
//                     >
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
//                     </svg>
//                   </button>
//                 ))}
//               </div>
//             </div>
//           </div>,
//           document.body
//         )}

//       {mobileMenuOpen && (
//         <div className="fixed inset-0 z-[10002] md:hidden flex justify-end">
//           <div
//             className="fixed inset-0 bg-black/45 backdrop-blur-xs transition-opacity"
//             onClick={() => setMobileMenuOpen(false)}
//           />

//           <div className="relative w-[85%] max-w-sm bg-gradient-to-b from-[#FFFBF5] to-[#FFF7ED] h-full shadow-2xl flex flex-col z-10">
//             <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-orange-100/60 to-rose-100/40">
//               <div className="flex items-center gap-2.5">
//                 <img
//                   src={logo}
//                   alt="Kalashree Homz"
//                   width={36}
//                   height={36}
//                   decoding="async"
//                   className="h-9 w-auto object-contain"
//                 />
//                 <span className="font-extrabold text-base bg-gradient-to-r from-orange-600 to-rose-600 bg-clip-text text-transparent">
//                   Kalashree Homz
//                 </span>
//               </div>
//               <button
//                 type="button"
//                 onClick={() => setMobileMenuOpen(false)}
//                 aria-label="Close menu"
//                 className="p-2 text-stone-600 hover:text-stone-900 bg-white/80 rounded-full transition-colors"
//               >
//                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//                 </svg>
//               </button>
//             </div>

//             {isAuthenticated ? (
//               <div className="px-5 py-3.5 bg-white/60 flex items-center gap-3">
//                 <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-rose-500 flex items-center justify-center text-white font-bold overflow-hidden shadow-sm">
//                   {profileImage ? (
//                     <img
//                       src={profileImage}
//                       alt="Profile"
//                       width={40}
//                       height={40}
//                       decoding="async"
//                       className="w-full h-full object-cover"
//                     />
//                   ) : (
//                     getInitials()
//                   )}
//                 </div>
//                 <div className="min-w-0 flex-1">
//                   <p className="font-bold text-stone-900 text-sm truncate">
//                     {user?.fullName || user?.name}
//                   </p>
//                   <p className="text-xs text-stone-500 truncate">{user?.email}</p>
//                 </div>
//               </div>
//             ) : (
//               <div className="px-4 pt-4 pb-2">
//                 <Link
//                   to="/login"
//                   onClick={() => setMobileMenuOpen(false)}
//                   className="flex items-center justify-center w-full py-2.5 px-4 text-sm font-bold text-white bg-gradient-to-r from-orange-500 to-rose-500 rounded-full shadow-sm"
//                 >
//                   Sign In / Register
//                 </Link>
//               </div>
//             )}

//             <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
//               <p className="px-2 pt-1 pb-1 text-[11px] font-bold uppercase tracking-wider text-amber-800/60">
//                 Categories
//               </p>

//               {loadingCategories ? (
//                 <div className="space-y-2.5 px-2">
//                   {[1, 2, 3, 4, 5].map((n) => (
//                     <div key={n} className="h-10 bg-orange-200/30 rounded-xl" />
//                   ))}
//                 </div>
//               ) : categories.length > 0 ? (
//                 categories.map((category) => {
//                   const hasSubs = category.subcategories && category.subcategories.length > 0;
//                   const isExpanded = expandedMobileCatId === category._id;

//                   return (
//                     <div key={category._id} className="rounded-xl overflow-hidden bg-white/80 shadow-2xs">
//                       <div className="flex items-center justify-between hover:bg-orange-50/70 transition-colors">
//                         <button
//                           type="button"
//                           onClick={() => handleCategoryClick(category.slug)}
//                           className="flex-1 text-left px-4 py-3 text-sm font-bold text-stone-800"
//                         >
//                           {category.name}
//                         </button>
//                         {hasSubs && (
//                           <button
//                             type="button"
//                             onClick={() =>
//                               setExpandedMobileCatId(isExpanded ? null : category._id)
//                             }
//                             aria-label="Toggle subcategories"
//                             className="p-3 text-stone-500 hover:text-orange-600"
//                           >
//                             <svg
//                               className={`w-4 h-4 transition-transform duration-200 ${
//                                 isExpanded ? "rotate-180 text-orange-600" : ""
//                               }`}
//                               fill="none"
//                               stroke="currentColor"
//                               viewBox="0 0 24 24"
//                             >
//                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
//                             </svg>
//                           </button>
//                         )}
//                       </div>

//                       {hasSubs && isExpanded && (
//                         <div className="bg-orange-50/40 px-3 py-2 space-y-1">
//                           {category.subcategories!.map((sub) => (
//                             <button
//                               type="button"
//                               key={sub._id || sub.slug}
//                               onClick={() => handleSubcategoryClick(sub.slug)}
//                               className="block w-full text-left px-3 py-2 text-xs font-medium text-stone-600 hover:text-orange-600 hover:bg-white rounded-lg transition-colors"
//                             >
//                               {sub.name}
//                             </button>
//                           ))}
//                         </div>
//                       )}
//                     </div>
//                   );
//                 })
//               ) : (
//                 <div className="text-center py-6 text-stone-400 text-sm">No categories available</div>
//               )}

//               {isAuthenticated && (
//                 <div className="pt-4 mt-2 space-y-1">
//                   <p className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-amber-800/60">
//                     My Account
//                   </p>
//                   <Link
//                     to="/profile"
//                     onClick={() => setMobileMenuOpen(false)}
//                     className="block px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-white rounded-xl"
//                   >
//                     My Profile
//                   </Link>
//                   <Link
//                     to="/order-success"
//                     onClick={() => setMobileMenuOpen(false)}
//                     className="block px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-white rounded-xl"
//                   >
//                     My Orders
//                   </Link>
//                   <Link
//                     to="/wishlist"
//                     onClick={() => setMobileMenuOpen(false)}
//                     className="block px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-white rounded-xl"
//                   >
//                     Wishlist
//                   </Link>
//                 </div>
//               )}
//             </div>

//             {isAuthenticated && (
//               <div className="p-4">
//                 <button
//                   type="button"
//                   onClick={handleLogout}
//                   className="w-full py-2.5 px-4 text-sm font-bold text-rose-600 bg-rose-100/80 hover:bg-rose-200/70 rounded-full transition-colors"
//                 >
//                   Sign Out
//                 </button>
//               </div>
//             )}
//           </div>
//         </div>
//       )}
//     </>
//   );
// };

// export default Navbar;
// //   );
// // };

// // export default Navbar;






























import React, { useState, useEffect, useRef } from "react";
import ReactDOM from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/FINAL LOGO FOR BRAND REGISTER-Picsart-BackgroundRemover.png";
import apiClient, { BASE_URL } from "../api/apiClient";
import SearchBar from "./SearchBar";

interface Subcategory {
  _id?: string;
  name: string;
  slug: string;
  isActive?: boolean;
}

interface Category {
  _id: string;
  name: string;
  slug: string;
  isActive: boolean;
  subcategories?: Subcategory[];
}

const CATEGORIES_CACHE_KEY = "kh_nav_categories_v1";

function readCachedCategories(): Category[] {
  try {
    const raw = sessionStorage.getItem(CATEGORIES_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const Navbar: React.FC = () => {
  const initialCategories = readCachedCategories();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedMobileCatId, setExpandedMobileCatId] = useState<string | null>(null);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [loadingCategories, setLoadingCategories] = useState(initialCategories.length === 0);
  const [error, setError] = useState<string | null>(null);

  const timeoutRef = useRef<number | null>(null);
  const navbarRef = useRef<HTMLElement>(null);

  const location = useLocation();
  const navigate = useNavigate();

  const { user, logout, isAuthenticated } = useAuth();
  const { getCartCount } = useCart();
  const cartCount = getCartCount();

  const profileImage = user?.profileImage || null;

  useEffect(() => {
    let active = true;

    const fetchCategories = async () => {
      try {
        if (initialCategories.length === 0) setLoadingCategories(true);
        setError(null);

        let categoriesData: any = null;

        try {
          const response = await apiClient.get("/categories");
          categoriesData = response.data;
        } catch {
          const cleanBase = (BASE_URL || "").replace(/\/$/, "");
          const endpoint = cleanBase.endsWith("/api")
            ? `${cleanBase}/categories`
            : `${cleanBase}/api/categories`;
          const res = await fetch(endpoint);
          if (res.ok) categoriesData = await res.json();
        }

        if (!active) return;

        if (categoriesData) {
          let categoriesArray: Category[] = [];
          if (Array.isArray(categoriesData)) categoriesArray = categoriesData;
          else if (Array.isArray(categoriesData.data)) categoriesArray = categoriesData.data;
          else if (Array.isArray(categoriesData.categories)) categoriesArray = categoriesData.categories;

          const activeCategories = categoriesArray.filter((cat) => cat?.isActive !== false);
          setCategories(activeCategories);

          try {
            sessionStorage.setItem(CATEGORIES_CACHE_KEY, JSON.stringify(activeCategories));
          } catch {
            // Ignore storage quota error
          }
        } else if (initialCategories.length === 0) {
          setError("Unable to load categories");
        }
      } catch {
        if (active && initialCategories.length === 0) {
          setError("Failed to load categories");
        }
      } finally {
        if (active) setLoadingCategories(false);
      }
    };

    fetchCategories();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 15);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest(".user-dropdown")) setUserDropdownOpen(false);
      if (!target.closest(".more-dropdown")) setMoreDropdownOpen(false);
      if (!target.closest(".category-nav") && !target.closest(".mega-dropdown")) {
        setActiveCategoryId(null);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setActiveCategoryId(null);
    setMoreDropdownOpen(false);
    setUserDropdownOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const getInitials = () => {
    const name = user?.fullName || user?.name || "User";
    return (
      name
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2) || "U"
    );
  };

  const handleCategoryClick = (slug: string) => {
    setActiveCategoryId(null);
    setMoreDropdownOpen(false);
    setMobileMenuOpen(false);
    navigate(`/category/${slug}`);
  };

  const handleSubcategoryClick = (slug: string) => {
    setActiveCategoryId(null);
    setMoreDropdownOpen(false);
    setMobileMenuOpen(false);
    navigate(`/category/${slug}`);
  };

  const handleMouseEnter = (categoryId: string) => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    setMoreDropdownOpen(false);
    setActiveCategoryId(categoryId);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = window.setTimeout(() => {
      setActiveCategoryId(null);
    }, 220);
  };

  const getMegaMenuPosition = () => {
    const rect = navbarRef.current?.getBoundingClientRect();
    if (!rect) return { top: 0 };
    return { top: rect.bottom };
  };

  const MAX_VISIBLE_CATEGORIES = 6;
  const visibleCategories = categories.slice(0, MAX_VISIBLE_CATEGORIES);
  const extraCategories = categories.slice(MAX_VISIBLE_CATEGORIES);
  const activeCategory = categories.find((cat) => cat._id === activeCategoryId);

  return (
    <>
      <nav
        ref={navbarRef}
        className={`fixed top-0 left-0 right-0 w-full z-[9999] transition-all duration-300 ${
          scrolled
            ? "bg-gradient-to-r from-[#FFF7ED]/95 via-[#FFFBF5]/95 to-[#FFF1F2]/95 backdrop-blur-xl shadow-[0_10px_35px_rgba(234,88,12,0.10)]"
            : "bg-gradient-to-r from-[#FFF7ED] via-[#FFFBF5] to-[#FFF1F2] shadow-[0_4px_20px_rgba(234,88,12,0.06)]"
        }`}
      >
        {/* ROW 1: LOGO + SEARCH + ACTIONS */}
        <div className="w-full pl-2 sm:pl-4 lg:pl-6 pr-3 sm:pr-6 lg:pr-8 pt-1.5 pb-0.5">
          <div className="flex items-center justify-between h-13 md:h-14 gap-2 sm:gap-4">
            <Link
              to="/"
              className="flex items-center gap-2 group flex-shrink-0 focus:outline-none mr-auto md:mr-0"
            >
              <img
                src={logo}
                alt="Kalashree Homz"
                width={52}
                height={52}
                decoding="async"
                className="h-10 sm:h-12 md:h-13 w-auto object-contain object-left transition-transform duration-300 group-hover:scale-105"
              />
              <div className="hidden sm:flex flex-col">
                <span className="text-base md:text-lg lg:text-xl font-extrabold tracking-tight bg-gradient-to-r from-orange-600 via-pink-600 to-purple-600 bg-clip-text text-transparent leading-none">
                  Kalashree Homz
                </span>
                <span className="text-[9px] font-semibold tracking-[0.15em] uppercase text-amber-800/60 mt-0.5">
                  Artisanal Home &amp; Decor
                </span>
              </div>
            </Link>

            <div className="flex-1 min-w-0 max-w-2xl mx-1 sm:mx-4 lg:mx-8">
              <SearchBar />
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
              <Link
                to="/wishlist"
                aria-label="Wishlist"
                className="relative p-2 text-stone-700 hover:text-rose-600 bg-white/80 hover:bg-rose-50 rounded-full shadow-2xs transition-all duration-200 group"
              >
                <svg
                  className="w-4 h-4 md:w-5 md:h-5 transition-transform duration-200 group-hover:scale-110"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.9}
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                  />
                </svg>
              </Link>

              <Link
                to="/cart"
                aria-label="Cart"
                className="relative p-2 text-stone-700 hover:text-orange-600 bg-white/80 hover:bg-orange-50 rounded-full shadow-2xs transition-all duration-200 group"
              >
                <svg
                  className="w-4 h-4 md:w-5 md:h-5 transition-transform duration-200 group-hover:scale-110"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.9}
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                  />
                </svg>
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-gradient-to-r from-orange-500 to-rose-500 text-white text-[10px] font-bold rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center shadow-sm">
                    {cartCount}
                  </span>
                )}
              </Link>

              {isAuthenticated ? (
                <div className="relative user-dropdown flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setUserDropdownOpen((prev) => !prev)}
                    className="flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full bg-white/85 hover:bg-orange-50 shadow-2xs transition-all duration-200"
                  >
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-500 to-rose-500 flex items-center justify-center text-white text-xs font-bold overflow-hidden shadow-sm">
                      {profileImage ? (
                        <img
                          src={profileImage}
                          alt="Profile"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        getInitials()
                      )}
                    </div>
                    <span className="hidden lg:block text-xs font-semibold text-stone-800 max-w-[85px] truncate">
                      {(user?.fullName || user?.name)?.split(" ")[0] || "Account"}
                    </span>
                    <svg
                      className={`w-3.5 h-3.5 text-stone-500 transition-transform duration-200 ${
                        userDropdownOpen ? "rotate-180 text-orange-600" : ""
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-60 bg-[#FFFDF9] rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.14)] overflow-hidden z-[10000]">
                      <div className="px-4 py-3 bg-gradient-to-r from-orange-100/70 to-rose-100/50 flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-500 to-rose-500 flex items-center justify-center text-white font-bold overflow-hidden shadow-sm flex-shrink-0">
                          {profileImage ? (
                            <img
                              src={profileImage}
                              alt="Profile"
                              decoding="async"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-sm">{getInitials()}</span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-stone-900 text-sm truncate">
                            {user?.fullName || user?.name}
                          </p>
                          <p className="text-xs text-stone-500 truncate">{user?.email}</p>
                        </div>
                      </div>

                      <div className="p-2 space-y-0.5">
                        <Link
                          to="/profile"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-3 px-3 py-2 text-stone-700 hover:bg-orange-50 hover:text-orange-600 rounded-xl transition-colors text-sm font-medium"
                        >
                          My Profile
                        </Link>
                        <Link
                          to="/my-orders"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-3 px-3 py-2 text-stone-700 hover:bg-orange-50 hover:text-orange-600 rounded-xl transition-colors text-sm font-medium"
                        >
                          My Orders
                        </Link>
                        <Link
                          to="/wishlist"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-3 px-3 py-2 text-stone-700 hover:bg-orange-50 hover:text-orange-600 rounded-xl transition-colors text-sm font-medium"
                        >
                          Wishlist
                        </Link>

                        <div className="pt-1 mt-1">
                          <button
                            type="button"
                            onClick={handleLogout}
                            className="flex items-center gap-3 px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-xl transition-colors w-full text-left text-sm font-semibold"
                          >
                            Logout
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="hidden sm:inline-flex items-center px-4 py-1.5 text-xs md:text-sm font-bold text-white bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 rounded-full shadow-sm hover:shadow transition-all duration-200 flex-shrink-0"
                >
                  Login
                </Link>
              )}

              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                className="md:hidden p-2 text-stone-700 hover:text-orange-600 bg-white/85 hover:bg-orange-50 rounded-full shadow-2xs transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* ROW 2: CATEGORIES BAR */}
        <div className="hidden md:block pb-1.5 pt-0 -mt-0.5">
          <div className="w-full px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-center flex-nowrap gap-1 lg:gap-1.5 category-nav">
              {loadingCategories ? (
                <div className="flex items-center gap-1.5 py-0.5">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <div key={n} className="h-7 w-22 bg-orange-200/40 rounded-full" />
                  ))}
                </div>
              ) : error ? (
                <span className="text-xs font-medium text-rose-500 py-0.5">{error}</span>
              ) : categories.length > 0 ? (
                <>
                  {visibleCategories.map((category) => {
                    const isCurrentRoute = location.pathname.includes(`/category/${category.slug}`);
                    const isHovered = activeCategoryId === category._id;
                    const hasSubcategories =
                      Array.isArray(category.subcategories) && category.subcategories.length > 0;

                    return (
                      <div
                        key={category._id}
                        className="relative flex-shrink-0"
                        onMouseEnter={() => handleMouseEnter(category._id)}
                        onMouseLeave={handleMouseLeave}
                      >
                        <button
                          type="button"
                          onClick={() => handleCategoryClick(category.slug)}
                          className={`group flex items-center gap-1 px-3 py-1 text-[12.5px] font-semibold rounded-full transition-all duration-200 whitespace-nowrap ${
                            isCurrentRoute || isHovered
                              ? "bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-xs"
                              : "bg-white/80 text-stone-700 hover:bg-orange-500/10 hover:text-orange-700"
                          }`}
                        >
                          <span>{category.name}</span>
                          {hasSubcategories && (
                            <svg
                              className={`w-3 h-3 transition-transform duration-200 ${
                                isHovered ? "rotate-180 text-white" : "text-stone-400 group-hover:text-orange-600"
                              }`}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 9l-7 7-7-7" />
                            </svg>
                          )}
                        </button>
                      </div>
                    );
                  })}

                  {extraCategories.length > 0 && (
                    <div
                      className="relative more-dropdown flex-shrink-0"
                      onMouseEnter={() => {
                        setActiveCategoryId(null);
                        setMoreDropdownOpen(true);
                      }}
                      onMouseLeave={() => setMoreDropdownOpen(false)}
                    >
                      <button
                        type="button"
                        onClick={() => setMoreDropdownOpen((prev) => !prev)}
                        className={`flex items-center gap-1 px-3 py-1 text-[12.5px] font-semibold rounded-full transition-all duration-200 whitespace-nowrap ${
                          moreDropdownOpen
                            ? "bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-xs"
                            : "bg-white/80 text-stone-700 hover:bg-orange-500/10 hover:text-orange-700"
                        }`}
                      >
                        <span>More</span>
                        <svg
                          className={`w-3 h-3 transition-transform duration-200 ${
                            moreDropdownOpen ? "rotate-180 text-white" : "text-stone-400"
                          }`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>

                      {moreDropdownOpen && (
                        <div className="absolute right-0 mt-1.5 w-60 bg-[#FFFDF9] rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.14)] py-2 z-[10000]">
                          {extraCategories.map((extraCat) => (
                            <button
                              type="button"
                              key={extraCat._id}
                              onClick={() => handleCategoryClick(extraCat.slug)}
                              className="w-full flex items-center justify-between px-4 py-2 text-sm font-medium text-stone-700 hover:bg-orange-50 hover:text-orange-600 transition-colors text-left"
                            >
                              <span className="truncate">{extraCat.name}</span>
                              {extraCat.subcategories && extraCat.subcategories.length > 0 && (
                                <span className="text-xs text-stone-400">
                                  {extraCat.subcategories.length}
                                </span>
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-xs text-stone-400 py-0.5">No categories available</div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* MEGA MENU PORTAL */}
      {activeCategoryId &&
        activeCategory &&
        activeCategory.subcategories &&
        activeCategory.subcategories.length > 0 &&
        ReactDOM.createPortal(
          <div
            className="fixed left-0 right-0 w-full bg-gradient-to-b from-[#FFFBF5]/98 to-[#FFF7ED]/98 backdrop-blur-xl shadow-[0_25px_50px_-12px_rgba(0,0,0,0.15)] z-[9998] mega-dropdown"
            style={{
              top: getMegaMenuPosition().top,
              maxHeight: "78vh",
              overflowY: "auto",
            }}
            onMouseEnter={() => handleMouseEnter(activeCategoryId)}
            onMouseLeave={handleMouseLeave}
          >
            <div className="max-w-7xl mx-auto px-6 lg:px-8 py-7">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-orange-600">
                    Curated Collection
                  </span>
                  <h3 className="text-xl font-extrabold text-stone-900 mt-0.5">
                    {activeCategory.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => handleCategoryClick(activeCategory.slug)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 hover:text-white bg-white hover:bg-orange-500 px-4 py-2 rounded-full shadow-xs transition-all duration-200"
                >
                  <span>Explore All {activeCategory.name}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5">
                {activeCategory.subcategories.map((sub) => (
                  <button
                    type="button"
                    key={sub._id || sub.slug}
                    onClick={() => handleSubcategoryClick(sub.slug)}
                    className="group flex items-center justify-between text-left px-4 py-2.5 text-sm font-medium text-stone-700 hover:text-orange-600 bg-white/80 hover:bg-orange-50 rounded-xl shadow-2xs transition-all duration-150"
                  >
                    <span className="truncate">{sub.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* MOBILE DRAWER */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[10002] md:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          <div className="relative w-[85%] max-w-sm bg-gradient-to-b from-[#FFFBF5] to-[#FFF7ED] h-full shadow-2xl flex flex-col z-10">
            <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-orange-100/60 to-rose-100/40">
              <div className="flex items-center gap-2.5">
                <img
                  src={logo}
                  alt="Kalashree Homz"
                  width={36}
                  height={36}
                  decoding="async"
                  className="h-9 w-auto object-contain"
                />
                <span className="font-extrabold text-base bg-gradient-to-r from-orange-600 to-rose-600 bg-clip-text text-transparent">
                  Kalashree Homz
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="p-2 text-stone-600 hover:text-stone-900 bg-white/80 rounded-full transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {isAuthenticated ? (
              <div className="px-5 py-3.5 bg-white/60 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-rose-500 flex items-center justify-center text-white font-bold overflow-hidden shadow-sm">
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt="Profile"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    getInitials()
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-stone-900 text-sm truncate">
                    {user?.fullName || user?.name}
                  </p>
                  <p className="text-xs text-stone-500 truncate">{user?.email}</p>
                </div>
              </div>
            ) : (
              <div className="px-4 pt-4 pb-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center w-full py-2.5 px-4 text-sm font-bold text-white bg-gradient-to-r from-orange-500 to-rose-500 rounded-full shadow-sm"
                >
                  Sign In / Register
                </Link>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
              <p className="px-2 pt-1 pb-1 text-[11px] font-bold uppercase tracking-wider text-amber-800/60">
                Categories
              </p>

              {loadingCategories ? (
                <div className="space-y-2.5 px-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <div key={n} className="h-10 bg-orange-200/30 rounded-xl" />
                  ))}
                </div>
              ) : categories.length > 0 ? (
                categories.map((category) => {
                  const hasSubs =
                    Array.isArray(category.subcategories) && category.subcategories.length > 0;
                  const isExpanded = expandedMobileCatId === category._id;

                  return (
                    <div
                      key={category._id}
                      className="rounded-xl overflow-hidden bg-white/80 shadow-2xs"
                    >
                      <div className="flex items-center justify-between hover:bg-orange-50/70 transition-colors">
                        <button
                          type="button"
                          onClick={() => handleCategoryClick(category.slug)}
                          className="flex-1 text-left px-4 py-3 text-sm font-bold text-stone-800"
                        >
                          {category.name}
                        </button>
                        {hasSubs && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedMobileCatId(isExpanded ? null : category._id)
                            }
                            aria-label="Toggle subcategories"
                            className="p-3 text-stone-500 hover:text-orange-600"
                          >
                            <svg
                              className={`w-4 h-4 transition-transform duration-200 ${
                                isExpanded ? "rotate-180 text-orange-600" : ""
                              }`}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          </button>
                        )}
                      </div>

                      {hasSubs && isExpanded && (
                        <div className="bg-orange-50/40 px-3 py-2 space-y-1">
                          {category.subcategories!.map((sub) => (
                            <button
                              type="button"
                              key={sub._id || sub.slug}
                              onClick={() => handleSubcategoryClick(sub.slug)}
                              className="w-full text-left px-3 py-2 text-xs font-semibold text-stone-700 hover:text-orange-600 hover:bg-white rounded-lg transition-colors"
                            >
                              {sub.name}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="text-xs text-stone-400 px-2 py-2">No categories available</div>
              )}

              <div className="pt-3 mt-3 border-t border-orange-200/50 space-y-1">
                <Link
                  to="/products"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2.5 text-sm font-semibold text-stone-700 hover:bg-white rounded-xl"
                >
                  All Products
                </Link>
                <Link
                  to="/wishlist"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2.5 text-sm font-semibold text-stone-700 hover:bg-white rounded-xl"
                >
                  Wishlist
                </Link>
                <Link
                  to="/cart"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2.5 text-sm font-semibold text-stone-700 hover:bg-white rounded-xl"
                >
                  Cart ({cartCount})
                </Link>
                {isAuthenticated && (
                  <>
                    <Link
                      to="/profile"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2.5 text-sm font-semibold text-stone-700 hover:bg-white rounded-xl"
                    >
                      My Profile
                    </Link>
                    <Link
                      to="/my-orders"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2.5 text-sm font-semibold text-stone-700 hover:bg-white rounded-xl"
                    >
                      My Orders
                    </Link>
                  </>
                )}
              </div>
            </div>

            {isAuthenticated && (
              <div className="p-4 border-t border-orange-200/50 bg-white/60">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full py-2.5 px-4 text-sm font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
