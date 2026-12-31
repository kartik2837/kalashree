

// import { Suspense, lazy, useEffect, useState } from "react";
// import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
// import { AuthProvider } from "./context/AuthContext";
// import { CartProvider } from "./context/CartContext";
// import ScrollToTop from "./components/ScrollToTop";

// // Eagerly loaded for instant first paint
// import Navbar from "./components/Navbar";
// import Home from "./pages/Home";
// import { AdminRoute, CustomerRoute } from "./components/ProtectedRoute";

// // Lazy-load Toaster after initial paint to reduce unused JS on first load
// const LazyToaster = lazy(() =>
//   import("react-hot-toast").then((m) => ({ default: m.Toaster }))
// );

// // Lazy-loaded pages
// const FtProcess = lazy(() => import("./pages/FtProcess"));
// const ProductList = lazy(() => import("./pages/ProductList"));
// const ProductDetail = lazy(() => import("./pages/ProductDetail"));
// const Cart = lazy(() => import("./pages/Cart"));
// const CategoryPage = lazy(() => import("./pages/CategoryPage"));
// const Login = lazy(() => import("./pages/Login"));
// const Signup = lazy(() => import("./pages/Signup"));
// const Profile = lazy(() => import("./pages/Profile"));
// const Wishlist = lazy(() => import("./pages/Wishlist"));
// const Checkout = lazy(() => import("./pages/Checkout"));
// const OrderSuccess = lazy(() => import("./pages/OrderSuccess"));
// const About = lazy(() => import("./pages/About"));
// const Contact = lazy(() => import("./pages/Contact"));
// const MyOrders = lazy(() => import("./pages/MyOrders"));
// const PolicyPage = lazy(() => import("./pages/PolicyPage"));

// // Lazy-loaded Admin pages
// const AdminLogin = lazy(() => import("./components/admin/AdminLogin"));
// const Dashboard = lazy(() => import("./components/admin/Dashboard"));
// const ProductsList = lazy(() => import("./components/admin/ProductsList"));
// const AddProduct = lazy(() => import("./components/admin/AddProduct"));
// const EditProduct = lazy(() => import("./components/admin/EditProduct"));
// const CategoriesList = lazy(() => import("./components/admin/CategoriesList"));
// const AddCategory = lazy(() => import("./components/admin/AddCategory"));
// const EditCategory = lazy(() => import("./components/admin/EditCategory"));
// const BannersList = lazy(() => import("./components/admin/BannersList"));
// const AddBanner = lazy(() => import("./components/admin/AddBanner"));
// const EditBanner = lazy(() => import("./components/admin/EditBanner"));
// const OrdersList = lazy(() => import("./components/admin/OrdersList"));
// const UsersList = lazy(() => import("./components/admin/UsersList"));
// const CertificatesList = lazy(() => import("./components/admin/CertificatesList"));
// const AddCertificate = lazy(() => import("./components/admin/AddCertificate"));
// const CouponsList = lazy(() => import("./components/admin/CouponsList"));
// const CreateCoupon = lazy(() => import("./components/admin/CreateCoupon"));
// const FooterPolicyManager = lazy(() => import("./components/admin/FooterPolicyManager"));
// const AboutManager = lazy(() => import("./components/admin/AboutManager"));
// const ContactManager = lazy(() => import("./components/admin/ContactManager"));

// const PageFallback = () => (
//   <div className="min-h-screen flex items-center justify-center bg-[#FFFBF5]">
//     <div className="animate-spin rounded-full h-8 w-8 border-3 border-orange-500 border-t-transparent" />
//   </div>
// );

// function AppLayout() {
//   const location = useLocation();
//   const isAdmin = location.pathname.startsWith("/admin");
//   const [mountToaster, setMountToaster] = useState(false);

//   useEffect(() => {
//     const id = window.setTimeout(() => setMountToaster(true), 1200);
//     return () => window.clearTimeout(id);
//   }, []);

//   return (
//     <>
//       <ScrollToTop />

//       {mountToaster && (
//         <Suspense fallback={null}>
//           <LazyToaster
//             position="top-right"
//             toastOptions={{
//               duration: 3000,
//               style: { background: "#363636", color: "#fff" },
//             }}
//           />
//         </Suspense>
//       )}

//       <div className="flex flex-col min-h-screen bg-[#FFFBF5]">
//         {!isAdmin && <Navbar />}

//         <main className="flex-grow min-h-screen">
//           <Suspense fallback={<PageFallback />}>
//             <Routes>
//               <Route path="/" element={<Home />} />
//               <Route path="/login" element={<Login />} />
//               <Route path="/signup" element={<Signup />} />
//               <Route path="/products" element={<ProductList />} />
//               <Route path="/product/:slug" element={<ProductDetail />} />
//               <Route path="/about" element={<About />} />
//               <Route path="/contact" element={<Contact />} />
//               <Route path="/category/:slug" element={<CategoryPage />} />
//               <Route path="/policy/:slug" element={<PolicyPage />} />
//               <Route path="/cart" element={<Cart />} />

//               <Route path="/checkout" element={<CustomerRoute><Checkout /></CustomerRoute>} />
//               <Route path="/order-success" element={<CustomerRoute><OrderSuccess /></CustomerRoute>} />
//               <Route path="/wishlist" element={<CustomerRoute><Wishlist /></CustomerRoute>} />
//               <Route path="/profile" element={<CustomerRoute><Profile /></CustomerRoute>} />
//               <Route path="/my-orders" element={<CustomerRoute><MyOrders /></CustomerRoute>} />

//               <Route path="/admin" element={<AdminLogin />} />
//               <Route path="/admin/dashboard" element={<AdminRoute><Dashboard /></AdminRoute>} />
//               <Route path="/admin/products" element={<AdminRoute><ProductsList /></AdminRoute>} />
//               <Route path="/admin/products/add" element={<AdminRoute><AddProduct /></AdminRoute>} />
//               <Route path="/admin/products/edit/:id" element={<AdminRoute><EditProduct /></AdminRoute>} />
//               <Route path="/admin/categories" element={<AdminRoute><CategoriesList /></AdminRoute>} />
//               <Route path="/admin/categories/add" element={<AdminRoute><AddCategory /></AdminRoute>} />
//               <Route path="/admin/categories/edit/:id" element={<AdminRoute><EditCategory /></AdminRoute>} />
//               <Route path="/admin/banners" element={<AdminRoute><BannersList /></AdminRoute>} />
//               <Route path="/admin/banners/add" element={<AdminRoute><AddBanner /></AdminRoute>} />
//               <Route path="/admin/banners/edit/:id" element={<AdminRoute><EditBanner /></AdminRoute>} />
//               <Route path="/admin/orders" element={<AdminRoute><OrdersList /></AdminRoute>} />
//               <Route path="/admin/users" element={<AdminRoute><UsersList /></AdminRoute>} />
//               <Route path="/admin/certificates" element={<AdminRoute><CertificatesList /></AdminRoute>} />
//               <Route path="/admin/certificates/add" element={<AdminRoute><AddCertificate /></AdminRoute>} />
//               <Route path="/admin/coupons" element={<AdminRoute><CouponsList /></AdminRoute>} />
//               <Route path="/admin/coupons/create" element={<AdminRoute><CreateCoupon /></AdminRoute>} />
//               <Route path="/admin/coupons/edit/:id" element={<AdminRoute><CreateCoupon /></AdminRoute>} />
//               <Route path="/admin/about" element={<AdminRoute><AboutManager /></AdminRoute>} />
//               <Route path="/admin/contact" element={<AdminRoute><ContactManager /></AdminRoute>} />
//               <Route path="/admin/footer" element={<AdminRoute><FooterPolicyManager /></AdminRoute>} />
//               <Route path="/admin/policies" element={<AdminRoute><FooterPolicyManager /></AdminRoute>} />

//               <Route path="*" element={<NotFound />} />
//             </Routes>
//           </Suspense>
//         </main>

//         {!isAdmin && (
//           <Suspense fallback={<div aria-hidden="true" className="w-full min-h-[320px] bg-[#FFFBF5]" />}>
//             <FtProcess />
//           </Suspense>
//         )}
//       </div>
//     </>
//   );
// }

// function App() {
//   return (
//     <AuthProvider>
//       <CartProvider>
//         <Router>
//           <AppLayout />
//         </Router>
//       </CartProvider>
//     </AuthProvider>
//   );
// }

// const NotFound = () => (
//   <div className="min-h-screen flex items-center justify-center bg-[#FFFBF5]">
//     <div className="text-center">
//       <h1 className="text-6xl font-bold text-stone-900 mb-4">404</h1>
//       <p className="text-xl text-stone-600 mb-8">Page not found</p>
//       <a
//         href="/"
//         className="px-6 py-3 bg-orange-500 text-white rounded-full hover:bg-orange-600 font-bold"
//       >
//         Go Home
//       </a>
//     </div>
//   </div>
// );

// export default App;























import { Suspense, lazy, useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import ScrollToTop from "./components/ScrollToTop";

// Eagerly loaded for instant first paint
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import { AdminRoute, CustomerRoute } from "./components/ProtectedRoute";

// Lazy-load Toaster after initial paint / first interaction
const LazyToaster = lazy(() =>
  import("react-hot-toast").then((m) => ({ default: m.Toaster }))
);

// Lazy-loaded pages
const FtProcess = lazy(() => import("./pages/FtProcess"));
const ProductList = lazy(() => import("./pages/ProductList"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const Cart = lazy(() => import("./pages/Cart"));
const CategoryPage = lazy(() => import("./pages/CategoryPage"));
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const Profile = lazy(() => import("./pages/Profile"));
const Wishlist = lazy(() => import("./pages/Wishlist"));
const Checkout = lazy(() => import("./pages/Checkout"));
const OrderSuccess = lazy(() => import("./pages/OrderSuccess"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const MyOrders = lazy(() => import("./pages/MyOrders"));
const PolicyPage = lazy(() => import("./pages/PolicyPage"));

// Lazy-loaded Admin pages
const AdminLogin = lazy(() => import("./components/admin/AdminLogin"));
const Dashboard = lazy(() => import("./components/admin/Dashboard"));
const ProductsList = lazy(() => import("./components/admin/ProductsList"));
const AddProduct = lazy(() => import("./components/admin/AddProduct"));
const EditProduct = lazy(() => import("./components/admin/EditProduct"));
const CategoriesList = lazy(() => import("./components/admin/CategoriesList"));
const AddCategory = lazy(() => import("./components/admin/AddCategory"));
const EditCategory = lazy(() => import("./components/admin/EditCategory"));
const BannersList = lazy(() => import("./components/admin/BannersList"));
const AddBanner = lazy(() => import("./components/admin/AddBanner"));
const EditBanner = lazy(() => import("./components/admin/EditBanner"));
const OrdersList = lazy(() => import("./components/admin/OrdersList"));
const UsersList = lazy(() => import("./components/admin/UsersList"));
const CertificatesList = lazy(() => import("./components/admin/CertificatesList"));
const AddCertificate = lazy(() => import("./components/admin/AddCertificate"));
const CouponsList = lazy(() => import("./components/admin/CouponsList"));
const CreateCoupon = lazy(() => import("./components/admin/CreateCoupon"));
const FooterPolicyManager = lazy(() => import("./components/admin/FooterPolicyManager"));
const AboutManager = lazy(() => import("./components/admin/AboutManager"));
const ContactManager = lazy(() => import("./components/admin/ContactManager"));

const PageFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#FFFBF5]">
    <div className="animate-spin rounded-full h-8 w-8 border-3 border-orange-500 border-t-transparent" />
  </div>
);

function AppLayout() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");
  const [mountDeferred, setMountDeferred] = useState(false);

  useEffect(() => {
    const activate = () => setMountDeferred(true);
    const timer = window.setTimeout(activate, 3500);
    window.addEventListener("pointerdown", activate, { once: true, passive: true });
    window.addEventListener("scroll", activate, { once: true, passive: true });
    window.addEventListener("keydown", activate, { once: true, passive: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", activate);
      window.removeEventListener("scroll", activate);
      window.removeEventListener("keydown", activate);
    };
  }, []);

  return (
    <>
      <ScrollToTop />

      {mountDeferred && (
        <Suspense fallback={null}>
          <LazyToaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: { background: "#363636", color: "#fff" },
            }}
          />
        </Suspense>
      )}

      <div className="flex flex-col min-h-screen bg-[#FFFBF5]">
        {!isAdmin && <Navbar />}

        <main className="flex-grow min-h-screen">
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/products" element={<ProductList />} />
              <Route path="/product/:slug" element={<ProductDetail />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/category/:slug" element={<CategoryPage />} />
              <Route path="/policy/:slug" element={<PolicyPage />} />
              <Route path="/cart" element={<Cart />} />

              <Route path="/checkout" element={<CustomerRoute><Checkout /></CustomerRoute>} />
              <Route path="/order-success" element={<CustomerRoute><OrderSuccess /></CustomerRoute>} />
              <Route path="/wishlist" element={<CustomerRoute><Wishlist /></CustomerRoute>} />
              <Route path="/profile" element={<CustomerRoute><Profile /></CustomerRoute>} />
              <Route path="/my-orders" element={<CustomerRoute><MyOrders /></CustomerRoute>} />

              <Route path="/admin" element={<AdminLogin />} />
              <Route path="/admin/dashboard" element={<AdminRoute><Dashboard /></AdminRoute>} />
              <Route path="/admin/products" element={<AdminRoute><ProductsList /></AdminRoute>} />
              <Route path="/admin/products/add" element={<AdminRoute><AddProduct /></AdminRoute>} />
              <Route path="/admin/products/edit/:id" element={<AdminRoute><EditProduct /></AdminRoute>} />
              <Route path="/admin/categories" element={<AdminRoute><CategoriesList /></AdminRoute>} />
              <Route path="/admin/categories/add" element={<AdminRoute><AddCategory /></AdminRoute>} />
              <Route path="/admin/categories/edit/:id" element={<AdminRoute><EditCategory /></AdminRoute>} />
              <Route path="/admin/banners" element={<AdminRoute><BannersList /></AdminRoute>} />
              <Route path="/admin/banners/add" element={<AdminRoute><AddBanner /></AdminRoute>} />
              <Route path="/admin/banners/edit/:id" element={<AdminRoute><EditBanner /></AdminRoute>} />
              <Route path="/admin/orders" element={<AdminRoute><OrdersList /></AdminRoute>} />
              <Route path="/admin/users" element={<AdminRoute><UsersList /></AdminRoute>} />
              <Route path="/admin/certificates" element={<AdminRoute><CertificatesList /></AdminRoute>} />
              <Route path="/admin/certificates/add" element={<AdminRoute><AddCertificate /></AdminRoute>} />
              <Route path="/admin/coupons" element={<AdminRoute><CouponsList /></AdminRoute>} />
              <Route path="/admin/coupons/create" element={<AdminRoute><CreateCoupon /></AdminRoute>} />
              <Route path="/admin/coupons/edit/:id" element={<AdminRoute><CreateCoupon /></AdminRoute>} />
              <Route path="/admin/about" element={<AdminRoute><AboutManager /></AdminRoute>} />
              <Route path="/admin/contact" element={<AdminRoute><ContactManager /></AdminRoute>} />
              <Route path="/admin/footer" element={<AdminRoute><FooterPolicyManager /></AdminRoute>} />
              <Route path="/admin/policies" element={<AdminRoute><FooterPolicyManager /></AdminRoute>} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>

        {!isAdmin && (
          mountDeferred ? (
            <Suspense fallback={<div aria-hidden="true" className="w-full min-h-[320px] bg-[#FFFBF5]" />}>
              <FtProcess />
            </Suspense>
          ) : (
            <div aria-hidden="true" className="w-full min-h-[320px] bg-[#FFFBF5]" />
          )
        )}
      </div>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <AppLayout />
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#FFFBF5]">
    <div className="text-center">
      <h1 className="text-6xl font-bold text-stone-900 mb-4">404</h1>
      <p className="text-xl text-stone-600 mb-8">Page not found</p>
      <a
        href="/"
        className="px-6 py-3 bg-orange-500 text-white rounded-full hover:bg-orange-600 font-bold"
      >
        Go Home
      </a>
    </div>
  </div>
);

export default App;

