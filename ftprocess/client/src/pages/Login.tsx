

// import { useState } from "react";
// import { Link, useNavigate, Navigate } from "react-router-dom";
// import { useAuth } from "../context/AuthContext";
// import toast from "react-hot-toast";
// import { FiMail, FiLock, FiEye, FiEyeOff, FiLogIn } from "react-icons/fi";
// import assets from '../assets/imagesd.jpg'

// export default function Login() {
//   const navigate = useNavigate();
//   const { login, isAuthenticated } = useAuth();
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);

//   // ✅ Direct redirect without useEffect
//   if (isAuthenticated) {
//     return <Navigate to="/" replace />;
//   }

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
    
//     if (!email || !password) {
//       toast.error("Please fill all fields");
//       return;
//     }
    
//     setLoading(true);
    
//     try {
//       await login(email, password);
//       // ✅ Redirect after successful login
//       navigate("/", { replace: true });
//     } catch (error: any) {
//       toast.error(error.message || "Login failed");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-white pt-16 md:pt-20">
//       <div className="flex min-h-[calc(100vh-5rem)]">
        
//         {/* LEFT SIDE - ONLY IMAGE */}
//         <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">
//           <img
//             src={assets}
//             alt="Industrial Equipment"
//             className="w-full h-full object-cover"
//           />
//         </div>

//         {/* RIGHT SIDE - LOGIN FORM */}
//         <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12 bg-white">
//           <div className="w-full max-w-md">
//             {/* Logo */}
//             <div className="text-center mb-8">
//               <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
//                 <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 13H9L8 4z" />
//                 </svg>
//               </div>
//               <h1 className="text-2xl font-bold text-gray-800">Welcome Back</h1>
//               <p className="text-gray-500 mt-1">Login to your account</p>
//             </div>

//             <form onSubmit={handleSubmit} className="space-y-5">
//               <div>
//                 <label className="block text-sm font-semibold text-gray-700 mb-2">
//                   Email Address
//                 </label>
//                 <div className="relative">
//                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                     <FiMail className="h-5 w-5 text-gray-400" />
//                   </div>
//                   <input
//                     type="email"
//                     value={email}
//                     onChange={(e) => setEmail(e.target.value)}
//                     className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
//                     placeholder="admin@ftprocess.com"
//                     required
//                   />
//                 </div>
//               </div>

//               <div>
//                 <label className="block text-sm font-semibold text-gray-700 mb-2">
//                   Password
//                 </label>
//                 <div className="relative">
//                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                     <FiLock className="h-5 w-5 text-gray-400" />
//                   </div>
//                   <input
//                     type={showPassword ? "text" : "password"}
//                     value={password}
//                     onChange={(e) => setPassword(e.target.value)}
//                     className="block w-full pl-10 pr-12 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
//                     placeholder="Enter your password"
//                     required
//                   />
//                   <button
//                     type="button"
//                     onClick={() => setShowPassword(!showPassword)}
//                     className="absolute inset-y-0 right-0 pr-3 flex items-center"
//                   >
//                     {showPassword ? (
//                       <FiEyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
//                     ) : (
//                       <FiEye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
//                     )}
//                   </button>
//                 </div>
//               </div>

//               <div className="flex items-center justify-between">
//                 <label className="flex items-center gap-2 cursor-pointer">
//                   <input type="checkbox" className="rounded border-gray-300 text-orange-500 focus:ring-orange-500" />
//                   <span className="text-sm text-gray-600">Remember me</span>
//                 </label>
//                 <Link to="/forgot-password" className="text-sm text-orange-500 hover:text-orange-600 font-medium">
//                   Forgot Password?
//                 </Link>
//               </div>

//               <button
//                 type="submit"
//                 disabled={loading}
//                 className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white py-3 rounded-xl font-semibold hover:from-orange-600 hover:to-orange-700 transition-all duration-300 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
//               >
//                 {loading ? (
//                   <>
//                     <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
//                     Logging in...
//                   </>
//                 ) : (
//                   <>
//                     <FiLogIn className="w-5 h-5" />
//                     Login
//                   </>
//                 )}
//               </button>
//             </form>

//             <div className="mt-6 text-center">
//               <p className="text-gray-600">
//                 Don't have an account?{" "}
//                 <Link to="/signup" className="text-orange-500 font-semibold hover:text-orange-600 transition">
//                   Sign Up
//                 </Link>
//               </p>
//             </div>

           

           
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }







import { useState } from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import { FiMail, FiLock, FiEye, FiEyeOff, FiLogIn, FiHome } from "react-icons/fi";
import bgImage from '../assets/imagesd.jpg';

export default function Login() {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error("Please fill all fields");
      return;
    }
    
    setLoading(true);
    
    try {
      await login(email, password);
      navigate("/", { replace: true });
    } catch (error: any) {
      toast.error(error.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    // ✅ pt-36 (144px) fully clears the fixed navbar (≈120px tall)
    <div className="min-h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat relative overflow-hidden pt-36">
      
      {/* 🔹 Sharp Background Image with subtle zoom animation */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat animate-zoom"
        style={{ 
          backgroundImage: `url(${bgImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      {/* 🔹 Overlay – NO blur, just dark gradient for readability */}
      <div className="absolute inset-0 bg-gradient-to-br from-black/50 via-black/30 to-amber-900/20"></div>

      {/* 🔹 Radial glow behind the card */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[600px] h-[600px] bg-amber-500/10 rounded-full blur-3xl"></div>
      </div>

      {/* 🔹 Login Card – with blur only on the card itself */}
      <div className="relative z-10 w-full max-w-md px-4">
        <div className="bg-white/15 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-white/20 hover:border-white/30 transition duration-300">
          
          {/* Brand Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-orange-500/30">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 13H9L8 4z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-white drop-shadow-lg">Welcome Back</h1>
            <p className="text-gray-300 mt-1">Login to your Klashree Homz account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiMail className="h-5 w-5 text-amber-300/70" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all"
                  placeholder="your@email.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiLock className="h-5 w-5 text-amber-300/70" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-12 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? (
                    <FiEyeOff className="h-5 w-5 text-gray-400 hover:text-white transition" />
                  ) : (
                    <FiEye className="h-5 w-5 text-gray-400 hover:text-white transition" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  className="rounded border-white/30 bg-white/10 text-amber-500 focus:ring-amber-500 focus:ring-offset-0" 
                />
                <span className="text-sm text-gray-300">Remember me</span>
              </label>
              <Link to="/forgot-password" className="text-sm text-amber-300 hover:text-amber-200 font-medium transition">
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white py-3 rounded-xl font-semibold hover:from-amber-600 hover:to-orange-600 transition-all duration-300 shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Logging in...
                </>
              ) : (
                <>
                  <FiLogIn className="w-5 h-5" />
                  Login
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-300">
              Don't have an account?{" "}
              <Link to="/signup" className="text-amber-300 font-semibold hover:text-amber-200 transition">
                Sign Up
              </Link>
            </p>
          </div>

          <div className="mt-4 text-center">
            <Link 
              to="/" 
              className="inline-flex items-center gap-2 text-gray-400 hover:text-white text-sm transition duration-200 hover:underline underline-offset-2"
            >
              <FiHome className="w-4 h-4" />
              Back to Store
            </Link>
          </div>
        </div>

        <p className="text-center text-gray-400/60 text-xs mt-6">
          © {new Date().getFullYear()} Klashree Homz. All rights reserved.
        </p>
      </div>

      {/* 🔹 Animation CSS */}
      <style>{`
        @keyframes zoom {
          0% { transform: scale(1); }
          50% { transform: scale(1.04); }
          100% { transform: scale(1); }
        }
        .animate-zoom {
          animation: zoom 6s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}