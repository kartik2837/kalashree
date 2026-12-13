





// // src/pages/Checkout.tsx
// import { useState, useEffect } from "react";
// import { Link, useNavigate, Navigate, useLocation } from "react-router-dom";
// import { useCart } from "../context/CartContext";
// import { useAuth } from "../context/AuthContext";
// import { adminApi } from "../api/adminApi";
// import { BASE_URL } from "../api/apiClient";
// import toast from "react-hot-toast";

// declare global {
//   interface Window {
//     Razorpay: any;
//   }
// }

// export default function Checkout() {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const { user } = useAuth();
//   const { cartItems, getCartSubtotal, getCartGST, clearCart } = useCart();

//   const locationState = location.state as { couponCode?: string; couponDiscount?: number } | null;
//   const [couponCode, setCouponCode] = useState<string>(locationState?.couponCode || "");
//   const [couponDiscount, setCouponDiscount] = useState<number>(locationState?.couponDiscount || 0);

//   const [formData, setFormData] = useState({
//     fullName: user?.fullName || user?.name || "",
//     email: user?.email || "",
//     phone: user?.phone || "",
//     address: "",
//     city: "",
//     state: "",
//     pincode: "",
//     paymentMethod: "cod"
//   });

//   const [isProcessing, setIsProcessing] = useState(false);
//   const [showSuccessModal, setShowSuccessModal] = useState(false);
//   const [orderDetailsState, setOrderDetailsState] = useState<any>(null);

//   // ✅ GST = 0 (removed)
//   const subtotal = getCartSubtotal();
//   const gst = 0; // GST removed
//   const deliveryFee = 100; // ✅ Fixed delivery fee ₹100
//   const total = subtotal + gst + deliveryFee - couponDiscount;

//   if (cartItems.length === 0 && !showSuccessModal) {
//     return <Navigate to="/order-success" replace />;
//   }

//   const getImageUrl = (imagePath: string): string => {
//     if (!imagePath) return "";
//     if (imagePath.startsWith("http")) return imagePath;
//     if (imagePath.startsWith("/uploads/")) return `${BASE_URL}${imagePath}`;
//     if (imagePath.startsWith("uploads/")) return `${BASE_URL}/${imagePath}`;
//     return `${BASE_URL}/uploads/${imagePath}`;
//   };

//   // ✅ Get size from cart item
//   const getItemSize = (item: any): string => {
//     if (item.size) return item.size;
//     if (item.selectedSize) return item.selectedSize;
//     if (item.productSize) return item.productSize;
//     return "Standard";
//   };

//   const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
//     const { name, value } = e.target;
//     setFormData({ ...formData, [name]: value });
//   };

//   const prepareOrderData = () => ({
//     fullName: formData.fullName,
//     email: formData.email,
//     phone: formData.phone,
//     address: formData.address,
//     city: formData.city,
//     state: formData.state,
//     pincode: formData.pincode,
//     paymentMethod: formData.paymentMethod,
//     subtotal: subtotal,
//     gst: gst,
//     deliveryFee: deliveryFee,
//     totalAmount: total,
//     couponCode: couponCode || null,
//     couponDiscount: couponDiscount || 0,
//     couponApplied: !!couponCode,
//     items: cartItems.map(item => ({
//       productId: item.productId || item.id,
//       name: item.name,
//       price: item.price,
//       quantity: item.quantity,
//       image: item.image,
//       size: getItemSize(item) // ✅ Size included
//     }))
//   });

//   const handleSuccess = (orderData: any, orderResponse: any) => {
//     const orderDetails = {
//       ...orderData,
//       _id: orderResponse.order?._id || orderResponse._id,
//       orderId: orderResponse.order?.orderId || orderResponse.orderId || `KLASHREE_ORD${Date.now().toString().slice(-6)}`,
//       orderDate: new Date().toISOString(),
//       orderStatus: "confirmed",
//       createdAt: orderResponse.order?.createdAt || new Date().toISOString()
//     };
//     localStorage.setItem("orderDetails", JSON.stringify(orderDetails));
//     clearCart();
//     setOrderDetailsState(orderDetails);
//     setShowSuccessModal(true);
//     toast.success("Order placed successfully!", { duration: 2000, position: "top-center" });
//   };

//   const handleCODOrder = async () => {
//     setIsProcessing(true);
//     const orderData = prepareOrderData();
//     try {
//       const result = await adminApi.createOrder(orderData);
//       const orderResponse = result.order || result;
//       handleSuccess(orderData, orderResponse);
//     } catch (error: any) {
//       console.error("Order failed:", error);
//       const fallbackOrder = {
//         ...orderData,
//         _id: `local_${Date.now()}`,
//         orderId: `KLASHREE_ORD${Date.now().toString().slice(-6)}`,
//         orderDate: new Date().toISOString(),
//         orderStatus: "confirmed",
//         createdAt: new Date().toISOString()
//       };
//       localStorage.setItem("orderDetails", JSON.stringify(fallbackOrder));
//       clearCart();
//       setOrderDetailsState(fallbackOrder);
//       setShowSuccessModal(true);
//       toast.success("Order placed successfully!", { duration: 2000, position: "top-center" });
//     } finally {
//       setIsProcessing(false);
//     }
//   };

//   const loadRazorpayScript = (): Promise<boolean> =>
//     new Promise((resolve) => {
//       if (window.Razorpay) return resolve(true);
//       const script = document.createElement('script');
//       script.src = 'https://checkout.razorpay.com/v1/checkout.js';
//       script.onload = () => resolve(true);
//       script.onerror = () => resolve(false);
//       document.body.appendChild(script);
//     });

//   const handleRazorpayPayment = async () => {
//     setIsProcessing(true);
//     try {
//       const isScriptLoaded = await loadRazorpayScript();
//       if (!isScriptLoaded) {
//         toast.error("Failed to load payment gateway. Please try again.");
//         setIsProcessing(false);
//         return;
//       }
//       const keyResponse = await adminApi.getRazorpayKey();
//       if (!keyResponse.success) {
//         toast.error("Failed to initialize payment. Please try again.");
//         setIsProcessing(false);
//         return;
//       }
//       const orderResponse = await adminApi.createRazorpayOrder(total);
//       if (!orderResponse.success) {
//         toast.error("Failed to create payment order. Please try again.");
//         setIsProcessing(false);
//         return;
//       }

//       const options = {
//         key: keyResponse.keyId,
//         amount: orderResponse.amount,
//         currency: orderResponse.currency,
//         name: "klashree Homz",
//         description: "Order Payment",
//         order_id: orderResponse.orderId,
//         handler: async (response: any) => {
//           try {
//             const orderData = prepareOrderData();
//             const verifyResponse = await adminApi.verifyRazorpayPayment({
//               razorpay_order_id: response.razorpay_order_id,
//               razorpay_payment_id: response.razorpay_payment_id,
//               razorpay_signature: response.razorpay_signature
//             }, orderData);
//             if (verifyResponse.success) {
//               handleSuccess(orderData, verifyResponse.order);
//             } else {
//               toast.error("Payment verification failed. Please contact support.");
//               setIsProcessing(false);
//             }
//           } catch (error) {
//             console.error("Verification error:", error);
//             toast.error("Payment verification failed. Please contact support.");
//             setIsProcessing(false);
//           }
//         },
//         prefill: {
//           name: formData.fullName,
//           email: formData.email,
//           contact: formData.phone,
//         },
//         notes: {
//           address: `${formData.address}, ${formData.city}, ${formData.state} - ${formData.pincode}`,
//         },
//         theme: { color: "#F97316" },
//         modal: {
//           ondismiss: () => {
//             setIsProcessing(false);
//             toast.error("Payment cancelled");
//           }
//         }
//       };
//       const razorpayInstance = new window.Razorpay(options);
//       razorpayInstance.open();
//     } catch (error: any) {
//       console.error("Razorpay error:", error);
//       toast.error(error.message || "Payment failed. Please try again.");
//       setIsProcessing(false);
//     }
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (formData.paymentMethod === "cod") {
//       await handleCODOrder();
//     } else if (formData.paymentMethod === "razorpay") {
//       await handleRazorpayPayment();
//     }
//   };

//   return (
//     <>
//       <div className="min-h-screen bg-gradient-to-b from-amber-50 via-white to-amber-50/30 py-8">
//         <div className="h-32 md:h-36 lg:h-40"></div>
//         <div className="container mx-auto px-4 py-6 max-w-7xl">
//           <div className="mb-6">
//             <div className="flex items-center gap-2 text-sm">
//               <Link to="/" className="text-gray-500 hover:text-amber-600">Home</Link>
//               <span className="text-gray-400">/</span>
//               <Link to="/cart" className="text-gray-500 hover:text-amber-600">Cart</Link>
//               <span className="text-gray-400">/</span>
//               <span className="text-amber-700 font-medium">Checkout</span>
//             </div>
//           </div>

//           <div className="mb-8">
//             <h1 className="text-3xl md:text-4xl font-light text-gray-800">Checkout</h1>
//             <p className="text-gray-500 mt-1">Complete your purchase securely</p>
//           </div>

//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//             <div className="lg:col-span-2">
//               <form onSubmit={handleSubmit}>
//                 {/* Personal Information */}
//                 <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/30 border border-amber-100/50 p-6 mb-6">
//                   <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
//                     <span className="w-6 h-6 bg-amber-500 text-white rounded-full flex items-center justify-center text-xs">1</span>
//                     Personal Information
//                   </h2>
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
//                       <input
//                         type="text"
//                         name="fullName"
//                         required
//                         value={formData.fullName}
//                         onChange={handleChange}
//                         className="w-full border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
//                         placeholder="Enter your full name"
//                       />
//                     </div>
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
//                       <input
//                         type="email"
//                         name="email"
//                         required
//                         value={formData.email}
//                         onChange={handleChange}
//                         className="w-full border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
//                         placeholder="your@email.com"
//                       />
//                     </div>
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
//                       <input
//                         type="tel"
//                         name="phone"
//                         required
//                         value={formData.phone}
//                         onChange={handleChange}
//                         className="w-full border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
//                         placeholder="+91 98765 43210"
//                       />
//                     </div>
//                   </div>
//                 </div>

//                 {/* Shipping Address */}
//                 <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/30 border border-amber-100/50 p-6 mb-6">
//                   <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
//                     <span className="w-6 h-6 bg-amber-500 text-white rounded-full flex items-center justify-center text-xs">2</span>
//                     Shipping Address
//                   </h2>
//                   <div className="space-y-4">
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">Street Address *</label>
//                       <textarea
//                         name="address"
//                         required
//                         rows={2}
//                         value={formData.address}
//                         onChange={handleChange}
//                         className="w-full border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
//                         placeholder="House No, Street, Area, Landmark"
//                       />
//                     </div>
//                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                       <div>
//                         <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
//                         <input
//                           type="text"
//                           name="city"
//                           required
//                           value={formData.city}
//                           onChange={handleChange}
//                           className="w-full border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
//                           placeholder="City"
//                         />
//                       </div>
//                       <div>
//                         <label className="block text-sm font-medium text-gray-700 mb-1">State *</label>
//                         <input
//                           type="text"
//                           name="state"
//                           required
//                           value={formData.state}
//                           onChange={handleChange}
//                           className="w-full border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
//                           placeholder="State"
//                         />
//                       </div>
//                       <div>
//                         <label className="block text-sm font-medium text-gray-700 mb-1">Pincode *</label>
//                         <input
//                           type="text"
//                           name="pincode"
//                           required
//                           value={formData.pincode}
//                           onChange={handleChange}
//                           className="w-full border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
//                           placeholder="Pincode"
//                         />
//                       </div>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Payment Method */}
//                 <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/30 border border-amber-100/50 p-6 mb-6">
//                   <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
//                     <span className="w-6 h-6 bg-amber-500 text-white rounded-full flex items-center justify-center text-xs">3</span>
//                     Payment Method
//                   </h2>
//                   <div className="space-y-4">
//                     <label
//                       className={`flex items-start gap-4 p-4 border-2 rounded-2xl cursor-pointer transition-all ${
//                         formData.paymentMethod === "cod"
//                           ? "border-amber-500 bg-amber-50 shadow-md"
//                           : "border-gray-200 hover:border-amber-300 hover:shadow-sm"
//                       }`}
//                     >
//                       <input
//                         type="radio"
//                         name="paymentMethod"
//                         value="cod"
//                         checked={formData.paymentMethod === "cod"}
//                         onChange={handleChange}
//                         className="mt-1 w-5 h-5 text-amber-500 shrink-0"
//                       />
//                       <div className="flex-1">
//                         <div className="flex items-center gap-2">
//                           <span className="text-2xl">💵</span>
//                           <p className="font-semibold text-gray-800">Cash on Delivery</p>
//                           <span className="ml-auto text-xs text-green-600 font-semibold bg-green-50 px-2 py-0.5 rounded-full">Recommended</span>
//                         </div>
//                         <p className="text-sm text-gray-500 mt-1">Pay with cash when you receive your order</p>
//                       </div>
//                     </label>

//                     <label
//                       className={`flex items-start gap-4 p-4 border-2 rounded-2xl cursor-pointer transition-all ${
//                         formData.paymentMethod === "razorpay"
//                           ? "border-amber-500 bg-amber-50 shadow-md"
//                           : "border-gray-200 hover:border-amber-300 hover:shadow-sm"
//                       }`}
//                     >
//                       <input
//                         type="radio"
//                         name="paymentMethod"
//                         value="razorpay"
//                         checked={formData.paymentMethod === "razorpay"}
//                         onChange={handleChange}
//                         className="mt-1 w-5 h-5 text-amber-500 shrink-0"
//                       />
//                       <div className="flex-1">
//                         <div className="flex items-center gap-2">
//                           <span className="text-2xl">💳</span>
//                           <p className="font-semibold text-gray-800">Online Payment</p>
//                           <span className="ml-auto">
//                             <img src="https://razorpay.com/assets/razorpay-glyph.svg" alt="Razorpay" className="h-5" />
//                           </span>
//                         </div>
//                         <p className="text-sm text-gray-500 mt-1">Pay securely via Credit/Debit Card, UPI, NetBanking</p>
//                         <div className="flex flex-wrap gap-2 mt-2">
//                           <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full">Cards</span>
//                           <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full">UPI</span>
//                           <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full">NetBanking</span>
//                           <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full">Wallet</span>
//                         </div>
//                       </div>
//                     </label>
//                   </div>
//                 </div>

//                 <button
//                   type="submit"
//                   disabled={isProcessing}
//                   className={`w-full py-4 rounded-2xl font-semibold text-lg transition-all flex items-center justify-center gap-3 ${
//                     isProcessing
//                       ? "bg-gray-200 cursor-not-allowed text-gray-500"
//                       : "bg-gradient-to-r from-amber-600 to-orange-600 text-white hover:from-amber-700 hover:to-orange-700 shadow-lg shadow-amber-200/50"
//                   }`}
//                 >
//                   {isProcessing ? (
//                     <>
//                       <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
//                         <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
//                         <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
//                       </svg>
//                       {formData.paymentMethod === "razorpay" ? "Redirecting to Payment..." : "Processing Order..."}
//                     </>
//                   ) : (
//                     <>🛒 Place Order • ₹{Math.round(total).toLocaleString()}</>
//                   )}
//                 </button>

//                 <p className="text-center text-xs text-gray-400 mt-4">
//                   By placing this order, you agree to our Terms & Conditions
//                 </p>
//               </form>
//             </div>

//             <div className="lg:col-span-1">
//               <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/30 border border-amber-100/50 p-6 sticky top-24">
//                 <h2 className="text-xl font-semibold text-gray-800 mb-4">Order Summary</h2>
//                 <div className="max-h-80 overflow-y-auto space-y-3 mb-4">
//                   {cartItems.map((item, idx) => (
//                     <div key={idx} className="flex gap-3 pb-3 border-b border-gray-100">
//                       <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
//                         <img
//                           src={getImageUrl(item.image)}
//                           alt={item.name}
//                           className="w-full h-full object-cover"
//                           onError={(e) => (e.target as HTMLImageElement).src = "https://via.placeholder.com/48"}
//                         />
//                       </div>
//                       <div className="flex-1">
//                         <p className="text-sm font-medium text-gray-800">{item.name}</p>
//                         <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
//                         {/* ✅ Size displayed here */}
//                         <p className="text-xs text-amber-600 font-medium">
//                           Size: {getItemSize(item)}
//                         </p>
//                       </div>
//                       <p className="text-sm font-medium text-gray-800">₹{(item.price * item.quantity).toLocaleString()}</p>
//                     </div>
//                   ))}
//                 </div>
//                 <div className="border-t border-gray-100 pt-3 space-y-2">
//                   <div className="flex justify-between text-sm">
//                     <span className="text-gray-600">Subtotal</span>
//                     <span className="text-gray-800">₹{Math.round(subtotal).toLocaleString()}</span>
//                   </div>
//                   <div className="flex justify-between text-sm">
//                     <span className="text-gray-600">Delivery Fee</span>
//                     <span className="font-semibold text-gray-800">₹{deliveryFee.toLocaleString()}</span>
//                   </div>
//                   <div className="flex justify-between text-sm">
//                     <span className="text-gray-600">GST</span>
//                     <span className="text-gray-800">₹{Math.round(gst).toLocaleString()}</span>
//                   </div>
//                   {couponCode && couponDiscount > 0 && (
//                     <div className="flex justify-between text-sm text-green-600">
//                       <span>Coupon Discount ({couponCode})</span>
//                       <span>-₹{Math.round(couponDiscount).toLocaleString()}</span>
//                     </div>
//                   )}
//                   <div className="border-t border-gray-100 pt-2 mt-2">
//                     <div className="flex justify-between font-bold text-lg">
//                       <span className="text-gray-900">Total</span>
//                       <span className="text-amber-700">₹{Math.round(total).toLocaleString()}</span>
//                     </div>
//                     {couponCode && <p className="text-xs text-green-600 mt-1">Coupon applied: {couponCode}</p>}
//                     <p className="text-xs text-gray-400 mt-1">Delivery in 3-5 business days</p>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Processing Modal */}
//         {isProcessing && (
//           <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
//             <div className="bg-white rounded-3xl p-6 max-w-sm w-full mx-4 text-center border border-amber-100/50 shadow-2xl">
//               <div className="w-16 h-16 border-4 border-gray-200 border-t-amber-500 rounded-full animate-spin mx-auto mb-4"></div>
//               <h3 className="font-semibold text-gray-800 text-lg mb-2">Processing Order</h3>
//               <p className="text-gray-500 text-sm">Please wait while we confirm your order...</p>
//             </div>
//           </div>
//         )}

//         {/* Success Modal */}
//         {showSuccessModal && orderDetailsState && (
//           <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
//             <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full p-10 text-center border border-amber-100/50 animate-scale-up relative overflow-hidden">
//               <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-amber-400 via-orange-500 to-amber-600"></div>
//               <div className="mt-2">
//                 <h2 className="text-4xl font-bold text-gray-800 mb-2">🎉 Order Confirmed!</h2>
//                 <p className="text-gray-500 text-base mb-1">Thank you for your purchase!</p>
//                 <p className="text-gray-500 text-sm mb-4">
//                   Your order <span className="font-semibold text-amber-600">{orderDetailsState.orderId}</span> has been placed successfully.
//                 </p>
//                 <div className="bg-amber-50 rounded-2xl p-4 mb-6 text-left">
//                   <div className="flex justify-between text-sm mb-1">
//                     <span className="text-gray-600">Order Total</span>
//                     <span className="font-bold text-amber-700">₹{orderDetailsState.totalAmount?.toLocaleString() || 0}</span>
//                   </div>
//                   <div className="flex justify-between text-sm mb-1">
//                     <span className="text-gray-600">Payment Method</span>
//                     <span className="font-medium">{orderDetailsState.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Razorpay'}</span>
//                   </div>
//                   <div className="flex justify-between text-sm">
//                     <span className="text-gray-600">Delivery Address</span>
//                     <span className="font-medium truncate max-w-[150px]">{orderDetailsState.city}, {orderDetailsState.state}</span>
//                   </div>
//                 </div>
//                 <p className="text-xs text-gray-400 mb-6">A confirmation email has been sent to your registered email.</p>
//                 <div className="flex flex-col sm:flex-row gap-3">
//                   <button
//                     onClick={() => {
//                       setShowSuccessModal(false);
//                       navigate("/order-success", { replace: true });
//                     }}
//                     className="flex-1 bg-gradient-to-r from-amber-600 to-orange-600 text-white py-3.5 rounded-2xl font-semibold hover:from-amber-700 hover:to-orange-700 transition shadow-lg shadow-amber-200/50 text-base"
//                   >
//                     View Order Details
//                   </button>
//                   <button
//                     onClick={() => {
//                       setShowSuccessModal(false);
//                       navigate("/");
//                     }}
//                     className="flex-1 bg-gray-100 text-gray-700 py-3.5 rounded-2xl font-semibold hover:bg-gray-200 transition text-base"
//                   >
//                     Continue Shopping
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     </>
//   );
// }







import { useState } from "react"; // ✅ useEffect हटाया – unused
import { Link, useNavigate, Navigate, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { adminApi } from "../api/adminApi";
import { BASE_URL } from "../api/apiClient";
import toast from "react-hot-toast";

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function Checkout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { cartItems, getCartSubtotal, clearCart } = useCart(); // ✅ getCartGST हटाया

  const locationState = location.state as { couponCode?: string; couponDiscount?: number } | null;
  // ✅ useState replaced with const for coupon – no setters needed
  const couponCode = locationState?.couponCode || "";
  const couponDiscount = locationState?.couponDiscount || 0;

  const [formData, setFormData] = useState({
    fullName: user?.fullName || user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    paymentMethod: "cod"
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [orderDetailsState, setOrderDetailsState] = useState<any>(null);

  const subtotal = getCartSubtotal();
  const gst = 0;
  const deliveryFee = 100;
  const total = subtotal + gst + deliveryFee - couponDiscount;

  if (cartItems.length === 0 && !showSuccessModal) {
    return <Navigate to="/order-success" replace />;
  }

  const getImageUrl = (imagePath: string): string => {
    if (!imagePath) return "";
    if (imagePath.startsWith("http")) return imagePath;
    if (imagePath.startsWith("/uploads/")) return `${BASE_URL}${imagePath}`;
    if (imagePath.startsWith("uploads/")) return `${BASE_URL}/${imagePath}`;
    return `${BASE_URL}/uploads/${imagePath}`;
  };

  const getItemSize = (item: any): string => {
    if (item.size) return item.size;
    if (item.selectedSize) return item.selectedSize;
    if (item.productSize) return item.productSize;
    return "Standard";
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const prepareOrderData = () => ({
    fullName: formData.fullName,
    email: formData.email,
    phone: formData.phone,
    address: formData.address,
    city: formData.city,
    state: formData.state,
    pincode: formData.pincode,
    paymentMethod: formData.paymentMethod,
    subtotal: subtotal,
    gst: gst,
    deliveryFee: deliveryFee,
    totalAmount: total,
    couponCode: couponCode || null,
    couponDiscount: couponDiscount || 0,
    couponApplied: !!couponCode,
    items: cartItems.map(item => ({
      productId: item.productId || item.id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      image: item.image,
      size: getItemSize(item)
    }))
  });

  const handleSuccess = (orderData: any, orderResponse: any) => {
    const orderDetails = {
      ...orderData,
      _id: orderResponse.order?._id || orderResponse._id,
      orderId: orderResponse.order?.orderId || orderResponse.orderId || `KLASHREE_ORD${Date.now().toString().slice(-6)}`,
      orderDate: new Date().toISOString(),
      orderStatus: "confirmed",
      createdAt: orderResponse.order?.createdAt || new Date().toISOString()
    };
    localStorage.setItem("orderDetails", JSON.stringify(orderDetails));
    clearCart();
    setOrderDetailsState(orderDetails);
    setShowSuccessModal(true);
    toast.success("Order placed successfully!", { duration: 2000, position: "top-center" });
  };

  const handleCODOrder = async () => {
    setIsProcessing(true);
    const orderData = prepareOrderData();
    try {
      const result = await adminApi.createOrder(orderData);
      const orderResponse = result.order || result;
      handleSuccess(orderData, orderResponse);
    } catch (error: any) {
      console.error("Order failed:", error);
      const fallbackOrder = {
        ...orderData,
        _id: `local_${Date.now()}`,
        orderId: `KLASHREE_ORD${Date.now().toString().slice(-6)}`,
        orderDate: new Date().toISOString(),
        orderStatus: "confirmed",
        createdAt: new Date().toISOString()
      };
      localStorage.setItem("orderDetails", JSON.stringify(fallbackOrder));
      clearCart();
      setOrderDetailsState(fallbackOrder);
      setShowSuccessModal(true);
      toast.success("Order placed successfully!", { duration: 2000, position: "top-center" });
    } finally {
      setIsProcessing(false);
    }
  };

  const loadRazorpayScript = (): Promise<boolean> =>
    new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handleRazorpayPayment = async () => {
    setIsProcessing(true);
    try {
      const isScriptLoaded = await loadRazorpayScript();
      if (!isScriptLoaded) {
        toast.error("Failed to load payment gateway. Please try again.");
        setIsProcessing(false);
        return;
      }
      const keyResponse = await adminApi.getRazorpayKey();
      if (!keyResponse.success) {
        toast.error("Failed to initialize payment. Please try again.");
        setIsProcessing(false);
        return;
      }
      const orderResponse = await adminApi.createRazorpayOrder(total);
      if (!orderResponse.success) {
        toast.error("Failed to create payment order. Please try again.");
        setIsProcessing(false);
        return;
      }

      const options = {
        key: keyResponse.keyId,
        amount: orderResponse.amount,
        currency: orderResponse.currency,
        name: "kalashree Homz",
        description: "Order Payment",
        order_id: orderResponse.orderId,
        handler: async (response: any) => {
          try {
            const orderData = prepareOrderData();
            const verifyResponse = await adminApi.verifyRazorpayPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            }, orderData);
            if (verifyResponse.success) {
              handleSuccess(orderData, verifyResponse.order);
            } else {
              toast.error("Payment verification failed. Please contact support.");
              setIsProcessing(false);
            }
          } catch (error) {
            console.error("Verification error:", error);
            toast.error("Payment verification failed. Please contact support.");
            setIsProcessing(false);
          }
        },
        prefill: {
          name: formData.fullName,
          email: formData.email,
          contact: formData.phone,
        },
        notes: {
          address: `${formData.address}, ${formData.city}, ${formData.state} - ${formData.pincode}`,
        },
        theme: { color: "#F97316" },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
            toast.error("Payment cancelled");
          }
        }
      };
      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.open();
    } catch (error: any) {
      console.error("Razorpay error:", error);
      toast.error(error.message || "Payment failed. Please try again.");
      setIsProcessing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.paymentMethod === "cod") {
      await handleCODOrder();
    } else if (formData.paymentMethod === "razorpay") {
      await handleRazorpayPayment();
    }
  };

  return (
    <>
      <div className="min-h-screen bg-gradient-to-b from-amber-50 via-white to-amber-50/30 py-8">
        <div className="h-32 md:h-36 lg:h-40"></div>
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="mb-6">
            <div className="flex items-center gap-2 text-sm">
              <Link to="/" className="text-gray-500 hover:text-amber-600">Home</Link>
              <span className="text-gray-400">/</span>
              <Link to="/cart" className="text-gray-500 hover:text-amber-600">Cart</Link>
              <span className="text-gray-400">/</span>
              <span className="text-amber-700 font-medium">Checkout</span>
            </div>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-light text-gray-800">Checkout</h1>
            <p className="text-gray-500 mt-1">Complete your purchase securely</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <form onSubmit={handleSubmit}>
                {/* Personal Information */}
                <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/30 border border-amber-100/50 p-6 mb-6">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 bg-amber-500 text-white rounded-full flex items-center justify-center text-xs">1</span>
                    Personal Information
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                      <input
                        type="text"
                        name="fullName"
                        required
                        value={formData.fullName}
                        onChange={handleChange}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                        placeholder="Enter your full name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                        placeholder="your@email.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
                      <input
                        type="tel"
                        name="phone"
                        required
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                        placeholder="+91 98765 43210"
                      />
                    </div>
                  </div>
                </div>

                {/* Shipping Address */}
                <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/30 border border-amber-100/50 p-6 mb-6">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 bg-amber-500 text-white rounded-full flex items-center justify-center text-xs">2</span>
                    Shipping Address
                  </h2>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Street Address *</label>
                      <textarea
                        name="address"
                        required
                        rows={2}
                        value={formData.address}
                        onChange={handleChange}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                        placeholder="House No, Street, Area, Landmark"
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                        <input
                          type="text"
                          name="city"
                          required
                          value={formData.city}
                          onChange={handleChange}
                          className="w-full border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                          placeholder="City"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">State *</label>
                        <input
                          type="text"
                          name="state"
                          required
                          value={formData.state}
                          onChange={handleChange}
                          className="w-full border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                          placeholder="State"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Pincode *</label>
                        <input
                          type="text"
                          name="pincode"
                          required
                          value={formData.pincode}
                          onChange={handleChange}
                          className="w-full border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                          placeholder="Pincode"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment Method */}
                <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/30 border border-amber-100/50 p-6 mb-6">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 bg-amber-500 text-white rounded-full flex items-center justify-center text-xs">3</span>
                    Payment Method
                  </h2>
                  <div className="space-y-4">
                    <label
                      className={`flex items-start gap-4 p-4 border-2 rounded-2xl cursor-pointer transition-all ${
                        formData.paymentMethod === "cod"
                          ? "border-amber-500 bg-amber-50 shadow-md"
                          : "border-gray-200 hover:border-amber-300 hover:shadow-sm"
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="cod"
                        checked={formData.paymentMethod === "cod"}
                        onChange={handleChange}
                        className="mt-1 w-5 h-5 text-amber-500 shrink-0"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">💵</span>
                          <p className="font-semibold text-gray-800">Cash on Delivery</p>
                          <span className="ml-auto text-xs text-green-600 font-semibold bg-green-50 px-2 py-0.5 rounded-full">Recommended</span>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">Pay with cash when you receive your order</p>
                      </div>
                    </label>

                    <label
                      className={`flex items-start gap-4 p-4 border-2 rounded-2xl cursor-pointer transition-all ${
                        formData.paymentMethod === "razorpay"
                          ? "border-amber-500 bg-amber-50 shadow-md"
                          : "border-gray-200 hover:border-amber-300 hover:shadow-sm"
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="razorpay"
                        checked={formData.paymentMethod === "razorpay"}
                        onChange={handleChange}
                        className="mt-1 w-5 h-5 text-amber-500 shrink-0"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl"></span>
                          <p className="font-semibold text-gray-800">Online Payment</p>
                          <span className="ml-auto">
                            <img src="https://razorpay.com/assets/razorpay-glyph.svg" alt="Razorpay" className="h-5" />
                          </span>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">Pay securely via Credit/Debit Card, UPI, NetBanking</p>
                        <div className="flex flex-wrap gap-2 mt-2">
                          <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full">Cards</span>
                          <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full">UPI</span>
                          <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full">NetBanking</span>
                          <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full">Wallet</span>
                        </div>
                      </div>
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isProcessing}
                  className={`w-full py-4 rounded-2xl font-semibold text-lg transition-all flex items-center justify-center gap-3 ${
                    isProcessing
                      ? "bg-gray-200 cursor-not-allowed text-gray-500"
                      : "bg-gradient-to-r from-amber-600 to-orange-600 text-white hover:from-amber-700 hover:to-orange-700 shadow-lg shadow-amber-200/50"
                  }`}
                >
                  {isProcessing ? (
                    <>
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                      {formData.paymentMethod === "razorpay" ? "Redirecting to Payment..." : "Processing Order..."}
                    </>
                  ) : (
                    <> Place Order • ₹{Math.round(total).toLocaleString()}</>
                  )}
                </button>

                <p className="text-center text-xs text-gray-400 mt-4">
                  By placing this order, you agree to our Terms & Conditions
                </p>
              </form>
            </div>

            <div className="lg:col-span-1">
              <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/30 border border-amber-100/50 p-6 sticky top-24">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Order Summary</h2>
                <div className="max-h-80 overflow-y-auto space-y-3 mb-4">
                  {cartItems.map((item, idx) => (
                    <div key={idx} className="flex gap-3 pb-3 border-b border-gray-100">
                      <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                        <img
                          src={getImageUrl(item.image)}
                          alt={item.name}
                          className="w-full h-full object-cover"
                          onError={(e) => (e.target as HTMLImageElement).src = "https://via.placeholder.com/48"}
                        />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-800">{item.name}</p>
                        <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                        <p className="text-xs text-amber-600 font-medium">
                          Size: {getItemSize(item)}
                        </p>
                      </div>
                      <p className="text-sm font-medium text-gray-800">₹{(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
                <div className="border-t border-gray-100 pt-3 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="text-gray-800">₹{Math.round(subtotal).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Delivery Fee</span>
                    <span className="font-semibold text-gray-800">₹{deliveryFee.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">GST</span>
                    <span className="text-gray-800">₹{Math.round(gst).toLocaleString()}</span>
                  </div>
                  {couponCode && couponDiscount > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Coupon Discount ({couponCode})</span>
                      <span>-₹{Math.round(couponDiscount).toLocaleString()}</span>
                    </div>
                  )}
                  <div className="border-t border-gray-100 pt-2 mt-2">
                    <div className="flex justify-between font-bold text-lg">
                      <span className="text-gray-900">Total</span>
                      <span className="text-amber-700">₹{Math.round(total).toLocaleString()}</span>
                    </div>
                    {couponCode && <p className="text-xs text-green-600 mt-1">Coupon applied: {couponCode}</p>}
                    <p className="text-xs text-gray-400 mt-1">Delivery in 3-5 business days</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Processing Modal */}
        {isProcessing && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-3xl p-6 max-w-sm w-full mx-4 text-center border border-amber-100/50 shadow-2xl">
              <div className="w-16 h-16 border-4 border-gray-200 border-t-amber-500 rounded-full animate-spin mx-auto mb-4"></div>
              <h3 className="font-semibold text-gray-800 text-lg mb-2">Processing Order</h3>
              <p className="text-gray-500 text-sm">Please wait while we confirm your order...</p>
            </div>
          </div>
        )}

        {/* Success Modal */}
        {showSuccessModal && orderDetailsState && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
            <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full p-10 text-center border border-amber-100/50 animate-scale-up relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-amber-400 via-orange-500 to-amber-600"></div>
              <div className="mt-2">
                <h2 className="text-4xl font-bold text-gray-800 mb-2">🎉 Order Confirmed!</h2>
                <p className="text-gray-500 text-base mb-1">Thank you for your purchase!</p>
                <p className="text-gray-500 text-sm mb-4">
                  Your order <span className="font-semibold text-amber-600">{orderDetailsState.orderId}</span> has been placed successfully.
                </p>
                <div className="bg-amber-50 rounded-2xl p-4 mb-6 text-left">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Order Total</span>
                    <span className="font-bold text-amber-700">₹{orderDetailsState.totalAmount?.toLocaleString() || 0}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Payment Method</span>
                    <span className="font-medium">{orderDetailsState.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Razorpay'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Delivery Address</span>
                    <span className="font-medium truncate max-w-[150px]">{orderDetailsState.city}, {orderDetailsState.state}</span>
                  </div>
                </div>
                <p className="text-xs text-gray-400 mb-6">A confirmation email has been sent to your registered email.</p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => {
                      setShowSuccessModal(false);
                      navigate("/order-success", { replace: true });
                    }}
                    className="flex-1 bg-gradient-to-r from-amber-600 to-orange-600 text-white py-3.5 rounded-2xl font-semibold hover:from-amber-700 hover:to-orange-700 transition shadow-lg shadow-amber-200/50 text-base"
                  >
                    View Order Details
                  </button>
                  <button
                    onClick={() => {
                      setShowSuccessModal(false);
                      navigate("/");
                    }}
                    className="flex-1 bg-gray-100 text-gray-700 py-3.5 rounded-2xl font-semibold hover:bg-gray-200 transition text-base"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
