
// // src/pages/Cart.tsx
// import { Link, useNavigate } from "react-router-dom";
// import { useCart } from "../context/CartContext";
// import { BASE_URL } from "../api/apiClient";
// import { useEffect, useState } from "react";
// import { adminApi } from "../api/adminApi";
// import toast from "react-hot-toast";

// export default function Cart() {
//   const navigate = useNavigate();
//   const {
//     cartItems = [],
//     updateQuantity,
//     removeFromCart,
//     clearCart,
//     getCartSubtotal,
//     getCartGST,
//     getCartShipping,
//     getCartGrandTotal
//   } = useCart();

//   // Coupon state
//   const [couponCode, setCouponCode] = useState("");
//   const [couponApplied, setCouponApplied] = useState(false);
//   const [couponDiscount, setCouponDiscount] = useState(0);
//   const [couponError, setCouponError] = useState("");
//   const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

//   // ✅ Delivery Fee = ₹100
//   const DELIVERY_CHARGE = 100;

//   // ✅ GST = 0 (removed) – override context values
//   const subtotal = getCartSubtotal ? getCartSubtotal() || 0 : 0;
//   const gst = 0; // GST removed
//   const shipping = DELIVERY_CHARGE;
//   const grandTotal = subtotal + gst + shipping - couponDiscount;

//   // Debugging – check if size is present (removed non-existing fields)
//   useEffect(() => {
//     console.log("Cart Items:", cartItems);
//     cartItems.forEach((item, index) => {
//       console.log(`Item ${index}:`, {
//         id: item.id,
//         productId: item.productId,
//         name: item.name,
//         size: item.size,
//         // ❌ removed: selectedSize & productSize (not on CartItem)
//         allKeys: Object.keys(item)
//       });
//     });
//   }, [cartItems]);

//   const formatPrice = (price: any): string => {
//     const num = Number(price);
//     if (isNaN(num) || num === undefined || num === null) {
//       return "0";
//     }
//     return num.toLocaleString('en-IN');
//   };

//   const getImageUrl = (imagePath: any): string => {
//     if (!imagePath) return "https://via.placeholder.com/96x96?text=No+Image";
//     if (typeof imagePath !== "string") return "https://via.placeholder.com/96x96?text=No+Image";
//     if (imagePath.startsWith("http")) return imagePath;
//     if (imagePath.startsWith("/uploads/")) return `${BASE_URL}${imagePath}`;
//     if (imagePath.startsWith("uploads/")) return `${BASE_URL}/${imagePath}`;
//     return `${BASE_URL}/uploads/${imagePath}`;
//   };

//   // ✅ Get size – checks all possible keys
//   const getItemSize = (item: any): string => {
//     if (item.size) return item.size;
//     if (item.selectedSize) return item.selectedSize;
//     if (item.productSize) return item.productSize;
//     // If still not found, log and return "Standard"
//     console.warn("Size not found in item. Item keys:", Object.keys(item));
//     return "Standard";
//   };

//   // Apply coupon
//   const applyCoupon = async () => {
//     const trimmedCode = couponCode.trim().toUpperCase();
//     if (!trimmedCode) {
//       setCouponError("Please enter a coupon code");
//       return;
//     }
//     if (couponApplied) {
//       setCouponError("Coupon already applied");
//       return;
//     }

//     setIsApplyingCoupon(true);
//     setCouponError("");
//     try {
//       const cartTotal = subtotal + shipping + gst;
//       const response = await adminApi.validateCoupon({
//         code: trimmedCode,
//         cartTotal: cartTotal,
//       });

//       if (response && response.success) {
//         const discount = response.data?.discountAmount || 0;
//         setCouponDiscount(discount);
//         setCouponApplied(true);
//         setCouponCode(trimmedCode);
//         toast.success(`Coupon applied! You saved ₹${formatPrice(discount)}`);
//       } else {
//         setCouponError(response?.message || "Invalid coupon code");
//       }
//     } catch (error: any) {
//       console.error("Coupon error:", error);
//       const msg = error?.response?.data?.message || "Failed to apply coupon";
//       setCouponError(msg);
//       toast.error(msg);
//     } finally {
//       setIsApplyingCoupon(false);
//     }
//   };

//   const removeCoupon = () => {
//     setCouponApplied(false);
//     setCouponDiscount(0);
//     setCouponCode("");
//     setCouponError("");
//     toast.success("Coupon removed");
//   };

//   const handleClearCart = () => {
//     if (window.confirm("Are you sure you want to clear your cart?")) {
//       clearCart();
//       setCouponApplied(false);
//       setCouponDiscount(0);
//     }
//   };

//   const handleCheckout = () => {
//     navigate("/checkout", {
//       state: {
//         couponCode: couponApplied ? couponCode : null,
//         couponDiscount: couponApplied ? couponDiscount : 0,
//       },
//     });
//   };

//   if (!Array.isArray(cartItems) || cartItems.length === 0) {
//     return (
//       <div className="min-h-screen bg-gradient-to-b from-amber-50 via-white to-amber-50/30 py-8">
//         <div className="h-32 md:h-36 lg:h-40"></div>
//         <div className="container mx-auto px-4 max-w-2xl">
//           <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/50 p-12 text-center border border-amber-100/50">
//             <div className="text-8xl mb-4">🛒</div>
//             <h1 className="text-3xl font-light text-gray-800 mb-3">Your Cart is Empty</h1>
//             <p className="text-gray-500 mb-8">Looks like you haven't added any products yet.</p>
//             <Link to="/products" className="inline-flex bg-amber-600 hover:bg-amber-700 text-white px-8 py-3 rounded-full transition shadow-lg shadow-amber-200/50">
//               Browse Products
//             </Link>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-b from-amber-50 via-white to-amber-50/30 py-8">
//       <div className="h-32 md:h-36 lg:h-40"></div>

//       <div className="container mx-auto px-4 max-w-7xl">
//         <div className="mb-8">
//           <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
//             <div>
//               <h1 className="text-3xl md:text-4xl font-light text-gray-800">Shopping Cart</h1>
//               <p className="text-gray-500 mt-1">{cartItems.length} items in your cart</p>
//             </div>
//             <Link to="/products" className="text-amber-600 hover:text-amber-700 text-sm font-medium flex items-center gap-1 transition">
//               ← Continue Shopping
//             </Link>
//           </div>
//         </div>

//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//           {/* Cart Items */}
//           <div className="lg:col-span-2">
//             <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/30 overflow-hidden border border-amber-100/50">
//               <div className="hidden md:grid grid-cols-12 gap-4 bg-gradient-to-r from-amber-50 to-orange-50 px-6 py-4 text-sm font-semibold text-gray-700 border-b border-amber-100/50">
//                 <div className="col-span-6">Product Details</div>
//                 <div className="col-span-2 text-center">Unit Price</div>
//                 <div className="col-span-2 text-center">Quantity</div>
//                 <div className="col-span-2 text-right">Total</div>
//               </div>

//               <div className="divide-y divide-gray-100">
//                 {cartItems.map((item, index) => {
//                   // ✅ Safe ID handling – supports string or number
//                   const itemId = item?.id ?? item?.productId ?? `item-${index}`;
//                   const itemName = item?.name || "Unknown Product";
//                   const itemPrice = Number(item?.price) || 0;
//                   const itemQuantity = Number(item?.quantity) || 0;
//                   const itemTotal = itemPrice * itemQuantity;
//                   const imageUrl = getImageUrl(item?.image);
//                   const itemCategory = item?.category || "General";
                  
//                   // ✅ Get size – now returns actual size if present
//                   const itemSize = getItemSize(item);

//                   return (
//                     <div key={String(itemId)} className="group hover:bg-amber-50/50 transition duration-200">
//                       <div className="px-4 md:px-6 py-5">
//                         <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
//                           <div className="md:col-span-6">
//                             <div className="flex gap-4">
//                               <div className="relative flex-shrink-0">
//                                 <img
//                                   src={imageUrl}
//                                   alt={itemName}
//                                   className="w-24 h-24 object-cover rounded-2xl bg-gray-100 shadow-md border border-amber-100/30"
//                                   onError={(e) => {
//                                     (e.target as HTMLImageElement).src = "https://via.placeholder.com/96x96?text=No+Image";
//                                   }}
//                                 />
//                               </div>
//                               <div className="flex-1 min-w-0">
//                                 <h3 className="font-semibold text-gray-800 text-lg leading-tight">
//                                   {itemName}
//                                 </h3>
//                                 {/* ✅ Size shown here – actual selected size */}
//                                 <p className="text-sm text-gray-600 mt-0.5">
//                                   <span className="font-medium">Size:</span> {itemSize}
//                                 </p>
//                                 <div className="flex items-center gap-2 mt-2 flex-wrap">
//                                   <span className="text-xs bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full font-medium">{itemCategory}</span>
//                                   <button 
//                                     onClick={() => removeFromCart(itemId, itemSize)} 
//                                     className="text-red-400 hover:text-red-600 text-xs font-medium transition"
//                                   >
//                                     Remove
//                                   </button>
//                                 </div>
//                               </div>
//                             </div>
//                           </div>

//                           <div className="md:col-span-2">
//                             <div className="text-center">
//                               <span className="text-gray-800 font-semibold text-lg">₹{formatPrice(itemPrice)}</span>
//                             </div>
//                           </div>

//                           <div className="md:col-span-2">
//                             <div className="flex items-center justify-center">
//                               <div className="inline-flex items-center border border-gray-200 rounded-xl overflow-hidden shadow-sm">
//                                 <button 
//                                   onClick={() => updateQuantity(itemId, itemQuantity - 1, itemSize)} 
//                                   className="w-9 h-9 bg-gray-50 hover:bg-amber-100 text-gray-600 font-bold transition"
//                                 >
//                                   −
//                                 </button>
//                                 <span className="w-14 text-center font-semibold text-gray-800">{itemQuantity}</span>
//                                 <button 
//                                   onClick={() => updateQuantity(itemId, itemQuantity + 1, itemSize)} 
//                                   className="w-9 h-9 bg-gray-50 hover:bg-amber-100 text-gray-600 font-bold transition"
//                                 >
//                                   +
//                                 </button>
//                               </div>
//                             </div>
//                           </div>

//                           <div className="md:col-span-2">
//                             <div className="text-right md:text-left">
//                               <span className="text-xl font-bold text-amber-700">₹{formatPrice(itemTotal)}</span>
//                             </div>
//                           </div>
//                         </div>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>

//               <div className="px-4 md:px-6 py-4 bg-amber-50/30 flex flex-col sm:flex-row justify-between items-center gap-3 border-t border-amber-100/50">
//                 <button onClick={handleClearCart} className="text-red-500 hover:text-red-700 font-medium text-sm transition">
//                   Clear Cart
//                 </button>
//                 <Link to="/products" className="text-amber-600 hover:text-amber-700 font-medium text-sm transition flex items-center gap-1">
//                   + Add More Items
//                 </Link>
//               </div>
//             </div>
//           </div>

//           {/* Order Summary */}
//           <div className="lg:col-span-1">
//             <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/30 overflow-hidden border border-amber-100/50 sticky top-24">
//               <div className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-6 py-4">
//                 <h2 className="text-xl font-semibold">Order Summary</h2>
//               </div>

//               <div className="p-6">
//                 <div className="space-y-4">
//                   <div className="flex justify-between text-gray-600">
//                     <span>Subtotal</span>
//                     <span className="font-semibold text-gray-800">₹{formatPrice(subtotal)}</span>
//                   </div>
//                   <div className="flex justify-between text-gray-600">
//                     <span>Delivery Charge</span>
//                     <span className="font-semibold text-gray-800">₹{formatPrice(shipping)}</span>
//                   </div>
//                   {couponApplied && couponDiscount > 0 && (
//                     <div className="flex justify-between text-green-600 bg-green-50 px-3 py-2 rounded-xl">
//                       <span>Coupon Discount</span>
//                       <span className="font-bold">-₹{formatPrice(couponDiscount)}</span>
//                     </div>
//                   )}
//                   <div className="border-t border-gray-200 my-3"></div>
//                   <div className="flex justify-between text-xl font-bold">
//                     <span className="text-gray-800">Total Amount</span>
//                     <span className="text-amber-700">₹{formatPrice(grandTotal)}</span>
//                   </div>
//                 </div>

//                 {/* Coupon Section */}
//                 <div className="mt-6">
//                   <div className="flex items-center gap-2">
//                     <input
//                       type="text"
//                       placeholder="Enter coupon code"
//                       value={couponCode}
//                       onChange={(e) => {
//                         setCouponCode(e.target.value);
//                         setCouponError("");
//                       }}
//                       disabled={couponApplied}
//                       className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-gray-50 text-sm disabled:opacity-50"
//                     />
//                     {!couponApplied ? (
//                       <button
//                         onClick={applyCoupon}
//                         disabled={isApplyingCoupon}
//                         className="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition whitespace-nowrap disabled:opacity-50"
//                       >
//                         {isApplyingCoupon ? "Checking..." : "Apply"}
//                       </button>
//                     ) : (
//                       <button
//                         onClick={removeCoupon}
//                         className="bg-red-500 hover:bg-red-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition whitespace-nowrap"
//                       >
//                         Remove
//                       </button>
//                     )}
//                   </div>
//                   {couponError && (
//                     <p className="text-red-500 text-xs mt-2">{couponError}</p>
//                   )}
//                   {couponApplied && (
//                     <p className="text-green-600 text-xs mt-2">✓ Coupon applied successfully!</p>
//                   )}
//                 </div>

//                 <button
//                   onClick={handleCheckout}
//                   className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white py-3.5 rounded-xl mt-6 font-semibold text-lg transition shadow-lg shadow-amber-200/50"
//                 >
//                   Proceed to Checkout
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }




















import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { BASE_URL } from "../api/apiClient";
import { useEffect, useState } from "react";
import { adminApi } from "../api/adminApi";
import toast from "react-hot-toast";

export default function Cart() {
  const navigate = useNavigate();
  const {
    cartItems = [],
    updateQuantity,
    removeFromCart,
    clearCart,
    getCartSubtotal,
    // ✅ getCartGST, getCartShipping, getCartGrandTotal हटाए – unused
  } = useCart();

  const [couponCode, setCouponCode] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponError, setCouponError] = useState("");
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  const DELIVERY_CHARGE = 100;
  const subtotal = getCartSubtotal ? getCartSubtotal() || 0 : 0;
  const gst = 0;
  const shipping = DELIVERY_CHARGE;
  const grandTotal = subtotal + gst + shipping - couponDiscount;

  useEffect(() => {
    console.log("Cart Items:", cartItems);
    cartItems.forEach((item, index) => {
      console.log(`Item ${index}:`, {
        id: item.id,
        productId: item.productId,
        name: item.name,
        size: item.size,
        allKeys: Object.keys(item)
      });
    });
  }, [cartItems]);

  const formatPrice = (price: any): string => {
    const num = Number(price);
    if (isNaN(num) || num === undefined || num === null) return "0";
    return num.toLocaleString('en-IN');
  };

  const getImageUrl = (imagePath: any): string => {
    if (!imagePath) return "https://via.placeholder.com/96x96?text=No+Image";
    if (typeof imagePath !== "string") return "https://via.placeholder.com/96x96?text=No+Image";
    if (imagePath.startsWith("http")) return imagePath;
    if (imagePath.startsWith("/uploads/")) return `${BASE_URL}${imagePath}`;
    if (imagePath.startsWith("uploads/")) return `${BASE_URL}/${imagePath}`;
    return `${BASE_URL}/uploads/${imagePath}`;
  };

  const getItemSize = (item: any): string => {
    if (item.size) return item.size;
    if (item.selectedSize) return item.selectedSize;
    if (item.productSize) return item.productSize;
    console.warn("Size not found in item. Item keys:", Object.keys(item));
    return "Standard";
  };

  const applyCoupon = async () => {
    const trimmedCode = couponCode.trim().toUpperCase();
    if (!trimmedCode) {
      setCouponError("Please enter a coupon code");
      return;
    }
    if (couponApplied) {
      setCouponError("Coupon already applied");
      return;
    }

    setIsApplyingCoupon(true);
    setCouponError("");
    try {
      const cartTotal = subtotal + shipping + gst;
      const response = await adminApi.validateCoupon({
        code: trimmedCode,
        cartTotal: cartTotal,
      });

      if (response && response.success) {
        const discount = response.data?.discountAmount || 0;
        setCouponDiscount(discount);
        setCouponApplied(true);
        setCouponCode(trimmedCode);
        toast.success(`Coupon applied! You saved ₹${formatPrice(discount)}`);
      } else {
        setCouponError(response?.message || "Invalid coupon code");
      }
    } catch (error: any) {
      console.error("Coupon error:", error);
      const msg = error?.response?.data?.message || "Failed to apply coupon";
      setCouponError(msg);
      toast.error(msg);
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const removeCoupon = () => {
    setCouponApplied(false);
    setCouponDiscount(0);
    setCouponCode("");
    setCouponError("");
    toast.success("Coupon removed");
  };

  const handleClearCart = () => {
    if (window.confirm("Are you sure you want to clear your cart?")) {
      clearCart();
      setCouponApplied(false);
      setCouponDiscount(0);
    }
  };

  const handleCheckout = () => {
    navigate("/checkout", {
      state: {
        couponCode: couponApplied ? couponCode : null,
        couponDiscount: couponApplied ? couponDiscount : 0,
      },
    });
  };

  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-50 via-white to-amber-50/30 py-8">
        <div className="h-32 md:h-36 lg:h-40"></div>
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/50 p-12 text-center border border-amber-100/50">
            <div className="text-8xl mb-4">🛒</div>
            <h1 className="text-3xl font-light text-gray-800 mb-3">Your Cart is Empty</h1>
            <p className="text-gray-500 mb-8">Looks like you haven't added any products yet.</p>
            <Link to="/products" className="inline-flex bg-amber-600 hover:bg-amber-700 text-white px-8 py-3 rounded-full transition shadow-lg shadow-amber-200/50">
              Browse Products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 via-white to-amber-50/30 py-8">
      <div className="h-32 md:h-36 lg:h-40"></div>

      <div className="container mx-auto px-4 max-w-7xl">
        <div className="mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-light text-gray-800">Shopping Cart</h1>
              <p className="text-gray-500 mt-1">{cartItems.length} items in your cart</p>
            </div>
            <Link to="/products" className="text-amber-600 hover:text-amber-700 text-sm font-medium flex items-center gap-1 transition">
              ← Continue Shopping
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/30 overflow-hidden border border-amber-100/50">
              <div className="hidden md:grid grid-cols-12 gap-4 bg-gradient-to-r from-amber-50 to-orange-50 px-6 py-4 text-sm font-semibold text-gray-700 border-b border-amber-100/50">
                <div className="col-span-6">Product Details</div>
                <div className="col-span-2 text-center">Unit Price</div>
                <div className="col-span-2 text-center">Quantity</div>
                <div className="col-span-2 text-right">Total</div>
              </div>

              <div className="divide-y divide-gray-100">
                {cartItems.map((item, index) => {
                  const itemId = item?.id ?? item?.productId ?? `item-${index}`;
                  const itemName = item?.name || "Unknown Product";
                  const itemPrice = Number(item?.price) || 0;
                  const itemQuantity = Number(item?.quantity) || 0;
                  const itemTotal = itemPrice * itemQuantity;
                  const imageUrl = getImageUrl(item?.image);
                  const itemCategory = item?.category || "General";
                  const itemSize = getItemSize(item);

                  return (
                    <div key={String(itemId)} className="group hover:bg-amber-50/50 transition duration-200">
                      <div className="px-4 md:px-6 py-5">
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                          <div className="md:col-span-6">
                            <div className="flex gap-4">
                              <div className="relative flex-shrink-0">
                                <img
                                  src={imageUrl}
                                  alt={itemName}
                                  className="w-24 h-24 object-cover rounded-2xl bg-gray-100 shadow-md border border-amber-100/30"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = "https://via.placeholder.com/96x96?text=No+Image";
                                  }}
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="font-semibold text-gray-800 text-lg leading-tight">
                                  {itemName}
                                </h3>
                                <p className="text-sm text-gray-600 mt-0.5">
                                  <span className="font-medium">Size:</span> {itemSize}
                                </p>
                                <div className="flex items-center gap-2 mt-2 flex-wrap">
                                  <span className="text-xs bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full font-medium">{itemCategory}</span>
                                  <button 
                                    onClick={() => removeFromCart(itemId, itemSize)} 
                                    className="text-red-400 hover:text-red-600 text-xs font-medium transition"
                                  >
                                    Remove
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="md:col-span-2">
                            <div className="text-center">
                              <span className="text-gray-800 font-semibold text-lg">₹{formatPrice(itemPrice)}</span>
                            </div>
                          </div>

                          <div className="md:col-span-2">
                            <div className="flex items-center justify-center">
                              <div className="inline-flex items-center border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                                <button 
                                  onClick={() => updateQuantity(itemId, itemQuantity - 1, itemSize)} 
                                  className="w-9 h-9 bg-gray-50 hover:bg-amber-100 text-gray-600 font-bold transition"
                                >
                                  −
                                </button>
                                <span className="w-14 text-center font-semibold text-gray-800">{itemQuantity}</span>
                                <button 
                                  onClick={() => updateQuantity(itemId, itemQuantity + 1, itemSize)} 
                                  className="w-9 h-9 bg-gray-50 hover:bg-amber-100 text-gray-600 font-bold transition"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          </div>

                          <div className="md:col-span-2">
                            <div className="text-right md:text-left">
                              <span className="text-xl font-bold text-amber-700">₹{formatPrice(itemTotal)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="px-4 md:px-6 py-4 bg-amber-50/30 flex flex-col sm:flex-row justify-between items-center gap-3 border-t border-amber-100/50">
                <button onClick={handleClearCart} className="text-red-500 hover:text-red-700 font-medium text-sm transition">
                  Clear Cart
                </button>
                <Link to="/products" className="text-amber-600 hover:text-amber-700 font-medium text-sm transition flex items-center gap-1">
                  + Add More Items
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/30 overflow-hidden border border-amber-100/50 sticky top-24">
              <div className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-6 py-4">
                <h2 className="text-xl font-semibold">Order Summary</h2>
              </div>

              <div className="p-6">
                <div className="space-y-4">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span className="font-semibold text-gray-800">₹{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Delivery Charge</span>
                    <span className="font-semibold text-gray-800">₹{formatPrice(shipping)}</span>
                  </div>
                  {couponApplied && couponDiscount > 0 && (
                    <div className="flex justify-between text-green-600 bg-green-50 px-3 py-2 rounded-xl">
                      <span>Coupon Discount</span>
                      <span className="font-bold">-₹{formatPrice(couponDiscount)}</span>
                    </div>
                  )}
                  <div className="border-t border-gray-200 my-3"></div>
                  <div className="flex justify-between text-xl font-bold">
                    <span className="text-gray-800">Total Amount</span>
                    <span className="text-amber-700">₹{formatPrice(grandTotal)}</span>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Enter coupon code"
                      value={couponCode}
                      onChange={(e) => {
                        setCouponCode(e.target.value);
                        setCouponError("");
                      }}
                      disabled={couponApplied}
                      className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-gray-50 text-sm disabled:opacity-50"
                    />
                    {!couponApplied ? (
                      <button
                        onClick={applyCoupon}
                        disabled={isApplyingCoupon}
                        className="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition whitespace-nowrap disabled:opacity-50"
                      >
                        {isApplyingCoupon ? "Checking..." : "Apply"}
                      </button>
                    ) : (
                      <button
                        onClick={removeCoupon}
                        className="bg-red-500 hover:bg-red-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition whitespace-nowrap"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  {couponError && (
                    <p className="text-red-500 text-xs mt-2">{couponError}</p>
                  )}
                  {couponApplied && (
                    <p className="text-green-600 text-xs mt-2">✓ Coupon applied successfully!</p>
                  )}
                </div>

                <button
                  onClick={handleCheckout}
                  className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white py-3.5 rounded-xl mt-6 font-semibold text-lg transition shadow-lg shadow-amber-200/50"
                >
                  Proceed to Checkout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
