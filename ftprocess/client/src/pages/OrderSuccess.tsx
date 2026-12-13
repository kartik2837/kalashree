// // src/pages/OrderSuccess.tsx
// import { useEffect, useState, useRef } from "react";
// import { Link, useNavigate, useParams } from "react-router-dom";
// import { BASE_URL } from "../api/apiClient";
// import apiClient from "../api/apiClient";
// import {
//   FiPrinter,
//   FiDownload,
//   FiCheckCircle,
//   FiTruck,
//   FiPackage,
//   FiMapPin,
//   FiCreditCard,
//   FiArrowLeft,
//   FiHeart,
//   FiRefreshCw,
//   FiXCircle,
// } from "react-icons/fi";
// import toast from "react-hot-toast";

// interface OrderDetails {
//   _id?: string;
//   fullName: string;
//   email: string;
//   phone: string;
//   address: string;
//   city: string;
//   state: string;
//   pincode: string;
//   paymentMethod: string;
//   totalAmount?: number;
//   total?: number;
//   subtotal?: number;
//   gst?: number;
//   deliveryFee?: number;
//   couponCode?: string | null;
//   couponDiscount?: number;
//   items: Array<{
//     id?: number;
//     productId?: string;
//     name: string;
//     price: number;
//     quantity: number;
//     image?: string;
//     size?: string;
//   }>;
//   orderDate?: string;
//   orderId?: string;
//   orderStatus?: string;
//   createdAt?: string;
//   awbNumber?: string | null;
//   shipmentStatus?: string;
//   trackingUrl?: string | null;
//   estimatedDelivery?: string | null;
// }

// type OrderStatus = "confirmed" | "accepted" | "shipped" | "delivered" | "cancelled" | "rejected";

// export default function OrderSuccess() {
//   const navigate = useNavigate();
//   const { id } = useParams();
//   const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [currentStatus, setCurrentStatus] = useState<OrderStatus>("confirmed");
//   const [cancelling, setCancelling] = useState(false);
//   const invoiceRef = useRef<HTMLDivElement>(null);

//   const getImageUrl = (imagePath: string): string => {
//     if (!imagePath) return "https://via.placeholder.com/80x80?text=No+Image";
//     if (imagePath.startsWith("http")) return imagePath;
//     if (imagePath.startsWith("/uploads/")) return `${BASE_URL}${imagePath}`;
//     if (imagePath.startsWith("uploads/")) return `${BASE_URL}/${imagePath}`;
//     return `${BASE_URL}/uploads/${imagePath}`;
//   };

//   const getItemSize = (item: any): string => {
//     if (item.size) return item.size;
//     if (item.selectedSize) return item.selectedSize;
//     if (item.productSize) return item.productSize;
//     return "Standard";
//   };

//   const fetchOrderFromBackend = async (orderId: string) => {
//     try {
//       const response = await apiClient.get(`/orders/${orderId}`);
//       return response.data;
//     } catch (error) {
//       console.error("Failed to fetch order:", error);
//       return null;
//     }
//   };

//   // ---------- Print & Download ----------
//   const handlePrintInvoice = () => {
//     const printContent = invoiceRef.current;
//     if (!printContent) return;
//     const originalTitle = document.title;
//     document.title = `Invoice_${orderDetails?.orderId || "order"}`;
//     const printWindow = window.open("", "_blank");
//     if (printWindow) {
//       printWindow.document.write(`
//         <html>
//           <head>
//             <title>Invoice - ${orderDetails?.orderId || "Order"}</title>
//             <style>
//               body { font-family: 'Georgia', serif; padding: 40px; margin: 0; background: #faf8f5; }
//               .invoice-container { max-width: 800px; margin: 0 auto; background: white; padding: 40px; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
//               .header { text-align: center; margin-bottom: 30px; border-bottom: 3px solid #d4a373; padding-bottom: 25px; }
//               .logo { font-size: 32px; font-weight: bold; color: #b8860b; letter-spacing: 2px; }
//               .logo-sub { font-size: 12px; color: #8b7355; letter-spacing: 4px; margin-top: 4px; }
//               .invoice-title { font-size: 22px; color: #5c4033; margin: 15px 0 5px; font-weight: normal; letter-spacing: 6px; }
//               .order-info { background: #f8f4ef; padding: 18px; border-radius: 10px; margin-bottom: 20px; border-left: 4px solid #d4a373; }
//               .info-row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; }
//               .customer-section { background: #faf8f5; padding: 18px; border-radius: 10px; margin-bottom: 20px; border: 1px solid #e8dcc8; }
//               .customer-section h3 { color: #5c4033; font-size: 16px; margin-bottom: 12px; letter-spacing: 2px; }
//               .customer-section p { margin: 4px 0; font-size: 14px; color: #4a3728; }
//               .items-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
//               .items-table th { background: #d4a373; color: white; padding: 12px; text-align: left; font-weight: 600; }
//               .items-table td { padding: 12px; border-bottom: 1px solid #e8dcc8; color: #4a3728; }
//               .total-section { text-align: right; margin-top: 20px; padding-top: 20px; border-top: 2px solid #d4a373; }
//               .total-section h3 { color: #b8860b; font-size: 24px; margin: 10px 0 0; }
//               .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e8dcc8; font-size: 12px; color: #8b7355; }
//               .footer .brand { color: #b8860b; font-weight: bold; font-size: 14px; }
//               .thankyou { text-align: center; font-size: 18px; color: #5c4033; margin: 10px 0; font-style: italic; }
//             </style>
//           </head>
//           <body>
//             <div class="invoice-container">${printContent.innerHTML}</div>
//           </body>
//         </html>
//       `);
//       printWindow.document.close();
//       printWindow.print();
//       printWindow.close();
//     }
//     document.title = originalTitle;
//   };

//   const handleDownloadInvoice = () => {
//     const invoiceContent = invoiceRef.current;
//     if (!invoiceContent) return;
//     const htmlContent = `<!DOCTYPE html>
//       <html>
//         <head>
//           <meta charset="UTF-8">
//           <title>Invoice_${orderDetails?.orderId || "order"}</title>
//           <style>
//             body { font-family: 'Georgia', serif; padding: 40px; max-width: 800px; margin: 0 auto; background: #faf8f5; }
//             .invoice-container { background: white; padding: 40px; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
//             .header { text-align: center; margin-bottom: 30px; border-bottom: 3px solid #d4a373; padding-bottom: 25px; }
//             .logo { font-size: 32px; font-weight: bold; color: #b8860b; letter-spacing: 2px; }
//             .logo-sub { font-size: 12px; color: #8b7355; letter-spacing: 4px; margin-top: 4px; }
//             .invoice-title { font-size: 22px; color: #5c4033; margin: 15px 0 5px; font-weight: normal; letter-spacing: 6px; }
//             .order-info { background: #f8f4ef; padding: 18px; border-radius: 10px; margin-bottom: 20px; border-left: 4px solid #d4a373; }
//             .info-row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; }
//             .customer-section { background: #faf8f5; padding: 18px; border-radius: 10px; margin-bottom: 20px; border: 1px solid #e8dcc8; }
//             .customer-section h3 { color: #5c4033; font-size: 16px; margin-bottom: 12px; letter-spacing: 2px; }
//             .customer-section p { margin: 4px 0; font-size: 14px; color: #4a3728; }
//             .items-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
//             .items-table th { background: #d4a373; color: white; padding: 12px; text-align: left; font-weight: 600; }
//             .items-table td { padding: 12px; border-bottom: 1px solid #e8dcc8; color: #4a3728; }
//             .total-section { text-align: right; margin-top: 20px; padding-top: 20px; border-top: 2px solid #d4a373; }
//             .total-section h3 { color: #b8860b; font-size: 24px; margin: 10px 0 0; }
//             .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e8dcc8; font-size: 12px; color: #8b7355; }
//             .footer .brand { color: #b8860b; font-weight: bold; font-size: 14px; }
//             .thankyou { text-align: center; font-size: 18px; color: #5c4033; margin: 10px 0; font-style: italic; }
//           </style>
//         </head>
//         <body>${invoiceContent.innerHTML}</body>
//       </html>`;
//     const blob = new Blob([htmlContent], { type: "text/html" });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = `Invoice_${orderDetails?.orderId || "order"}.html`;
//     document.body.appendChild(a);
//     a.click();
//     document.body.removeChild(a);
//     URL.revokeObjectURL(url);
//   };

//   // ---------- Cancel Order ----------
//   const handleCancelOrder = async () => {
//     if (!orderDetails?._id) return;
//     const confirmCancel = window.confirm(
//       "Are you sure you want to cancel this order? This will also cancel the shipment if not yet delivered."
//     );
//     if (!confirmCancel) return;
//     setCancelling(true);
//     try {
//       const response = await apiClient.delete(`/orders/${orderDetails._id}/cancel`);
//       if (response.data.success) {
//         toast.success("Order cancelled successfully!");
//         const updatedOrder = await fetchOrderFromBackend(orderDetails._id);
//         if (updatedOrder) {
//           setOrderDetails(updatedOrder);
//           setCurrentStatus(updatedOrder.orderStatus as OrderStatus || "confirmed");
//         }
//       } else {
//         toast.error(response.data.message || "Failed to cancel order");
//       }
//     } catch (error: any) {
//       console.error("Cancel error:", error);
//       toast.error(error.response?.data?.message || "Something went wrong");
//     } finally {
//       setCancelling(false);
//     }
//   };

//   // ---------- Refresh Status ----------
//   const handleRefreshStatus = async () => {
//     if (!orderDetails?._id) return;
//     toast.loading("Checking for updates...", { id: "status-refresh" });
//     const updated = await fetchOrderFromBackend(orderDetails._id);
//     if (updated) {
//       const localOrder = localStorage.getItem("orderDetails");
//       if (localOrder) {
//         const localParsed = JSON.parse(localOrder);
//         if (localParsed.items) {
//           updated.items = updated.items.map((item: any, idx: number) => {
//             const localItem = localParsed.items[idx];
//             if (localItem && localItem.size && !item.size) {
//               return { ...item, size: localItem.size };
//             }
//             return item;
//           });
//         }
//       }
//       setOrderDetails(updated);
//       setCurrentStatus(updated.orderStatus as OrderStatus || "confirmed");
//       toast.success("Status updated!", { id: "status-refresh" });
//     } else {
//       toast.error("Could not fetch latest status", { id: "status-refresh" });
//     }
//   };

//   // ---------- Load Order ----------
//   useEffect(() => {
//     const loadOrder = async () => {
//       setLoading(true);
//       let orderId = id;
//       let localOrder = null;
//       const savedOrder = localStorage.getItem("orderDetails");
//       if (savedOrder) {
//         localOrder = JSON.parse(savedOrder);
//         if (!orderId) {
//           orderId = localOrder._id || localOrder.orderId;
//         }
//       }
//       if (orderId) {
//         const backendOrder = await fetchOrderFromBackend(orderId);
//         if (backendOrder) {
//           if (localOrder && localOrder.items) {
//             backendOrder.items = backendOrder.items.map((item: any, idx: number) => {
//               const localItem = localOrder.items[idx];
//               if (localItem && localItem.size && !item.size) {
//                 return { ...item, size: localItem.size };
//               }
//               return item;
//             });
//           }
//           setOrderDetails(backendOrder);
//           setCurrentStatus(backendOrder.orderStatus as OrderStatus || "confirmed");
//           setLoading(false);
//           return;
//         }
//       }
//       if (localOrder) {
//         setOrderDetails(localOrder);
//         setCurrentStatus(localOrder.orderStatus as OrderStatus || "confirmed");
//         setLoading(false);
//         return;
//       }
//       navigate("/products", { replace: true });
//     };
//     loadOrder();

//     const interval = setInterval(() => {
//       if (orderDetails?._id) {
//         fetchOrderFromBackend(orderDetails._id).then((updatedOrder) => {
//           if (updatedOrder && updatedOrder.orderStatus !== currentStatus) {
//             const localOrder = localStorage.getItem("orderDetails");
//             if (localOrder) {
//               const localParsed = JSON.parse(localOrder);
//               if (localParsed.items) {
//                 updatedOrder.items = updatedOrder.items.map((item: any, idx: number) => {
//                   const localItem = localParsed.items[idx];
//                   if (localItem && localItem.size && !item.size) {
//                     return { ...item, size: localItem.size };
//                   }
//                   return item;
//                 });
//               }
//             }
//             setOrderDetails(updatedOrder);
//             setCurrentStatus(updatedOrder.orderStatus as OrderStatus);
//           }
//         });
//       }
//     }, 10000);
//     return () => clearInterval(interval);
//   }, [navigate, id, orderDetails?._id, currentStatus]);

//   // ---------- Helpers ----------
//   const getShipmentStatusColor = (status?: string): string => {
//     if (!status) return "bg-gray-100 text-gray-700";
//     const colors: Record<string, string> = {
//       pending: "bg-yellow-100 text-yellow-700",
//       packed: "bg-indigo-100 text-indigo-700",
//       picked: "bg-blue-100 text-blue-700",
//       in_transit: "bg-purple-100 text-purple-700",
//       out_for_delivery: "bg-orange-100 text-orange-700",
//       delivered: "bg-green-100 text-green-700",
//       cancelled: "bg-red-100 text-red-700",
//     };
//     return colors[status.toLowerCase()] || "bg-gray-100 text-gray-700";
//   };

//   const formatDate = (dateStr?: string) => {
//     if (!dateStr) return "N/A";
//     try {
//       return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
//     } catch {
//       return "Invalid date";
//     }
//   };

//   const getStepIndex = (): number => {
//     const shipmentStatus = (orderDetails?.shipmentStatus || "").toLowerCase();
//     if (shipmentStatus === "delivered") return 3;
//     if (shipmentStatus === "out_for_delivery") return 2;
//     if (shipmentStatus === "in_transit" || shipmentStatus === "shipped" || shipmentStatus === "picked") return 1;
//     const orderStatus = (currentStatus || "").toLowerCase();
//     if (orderStatus === "delivered") return 3;
//     if (orderStatus === "shipped" || orderStatus === "processing" || orderStatus === "accepted") return 1;
//     if (orderStatus === "confirmed") return 0;
//     return 0;
//   };

//   const currentStepIndex = getStepIndex();

//   // ---------- Render ----------
//   if (loading) {
//     return (
//       <div className="min-h-screen bg-gradient-to-b from-amber-50 via-white to-amber-50/30 flex items-center justify-center pt-20">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-600 mx-auto"></div>
//           <p className="mt-3 text-sm font-medium text-gray-600">Loading your order...</p>
//         </div>
//       </div>
//     );
//   }

//   if (!orderDetails) {
//     return (
//       <div className="min-h-screen bg-gradient-to-b from-amber-50 via-white to-amber-50/30 pt-20">
//         <div className="h-32 md:h-36 lg:h-40"></div>
//         <div className="container mx-auto px-4 max-w-6xl py-6 text-center">
//           <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/50 p-12 border border-amber-100/50">
//             <FiPackage className="w-20 h-20 text-gray-300 mx-auto mb-4" />
//             <p className="text-gray-500 text-lg">Order not found</p>
//             <Link to="/products" className="inline-block mt-6 bg-amber-600 hover:bg-amber-700 text-white px-8 py-3 rounded-full transition shadow-lg shadow-amber-200/50">
//               Continue Shopping
//             </Link>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   const orderId = orderDetails.orderId || orderDetails._id || `KaLASHREE_ORD${Date.now()}`;
//   const orderDate = orderDetails.orderDate || orderDetails.createdAt;
//   const formattedDate = orderDate
//     ? new Date(orderDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
//     : new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

//   const totalAmount = orderDetails.totalAmount || orderDetails.total || 0;
//   const subtotal = orderDetails.subtotal ?? totalAmount * 0.82;
//   const gstAmount = orderDetails.gst ?? totalAmount * 0.18;
//   const deliveryFee = orderDetails.deliveryFee ?? 100;
//   const couponDiscount = orderDetails.couponDiscount || 0;
//   const couponCode = orderDetails.couponCode || null;
//   const effectiveSubtotal = orderDetails.subtotal ?? subtotal;
//   const effectiveGst = orderDetails.gst ?? gstAmount;

//   const isCancelled = (currentStatus || "").toLowerCase() === "cancelled";

//   const steps = [
//     { key: "confirmed", label: "Order Confirmed", icon: <FiCheckCircle className="w-5 h-5" />, date: formattedDate },
//     { key: "in_transit", label: "In Transit", icon: <FiTruck className="w-5 h-5" />, date: "1-2 days after confirmation" },
//     { key: "out_for_delivery", label: "Out for Delivery", icon: <FiTruck className="w-5 h-5" />, date: "On delivery day" },
//     { key: "delivered", label: "Delivered", icon: <FiPackage className="w-5 h-5" />, date: "Delivered to you" },
//   ];

//   if (isCancelled) {
//     return (
//       <div className="min-h-screen bg-gradient-to-b from-amber-50 via-white to-amber-50/30 pt-20">
//         <div className="h-32 md:h-36 lg:h-40"></div>
//         <div className="container mx-auto px-4 max-w-4xl py-6">
//           <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/50 p-8 text-center border border-amber-100/50">
//             <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
//               <FiXCircle className="w-10 h-10 text-red-500" />
//             </div>
//             <h2 className="text-2xl font-bold text-red-600 mb-2">Order Cancelled</h2>
//             <p className="text-gray-500 mb-6">Your order has been cancelled. Please contact support for assistance.</p>
//             <Link to="/products" className="inline-block bg-amber-600 hover:bg-amber-700 text-white px-8 py-3 rounded-full transition shadow-lg shadow-amber-200/50">
//               Continue Shopping
//             </Link>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-b from-amber-50 via-white to-amber-50/30 pt-20">
//       <div className="h-32 md:h-36 lg:h-40"></div>
//       <div ref={invoiceRef} className="hidden">
//         <div className="invoice-container">
//           <div className="header">
//             <div className="logo">✦ kalashree Homz</div>
//             <div className="logo-sub">Premium Furniture & Home Decor</div>
//             <div className="invoice-title">I N V O I C E</div>
//           </div>
//           <div className="order-info">
//             <div className="info-row"><span><strong>Order ID:</strong> {orderId}</span><span><strong>Date:</strong> {formattedDate}</span></div>
//             <div className="info-row"><span><strong>Payment Status:</strong> {orderDetails.paymentMethod === "cod" ? "Pending" : "Paid"}</span><span><strong>Order Status:</strong> {currentStatus}</span></div>
//           </div>
//           <div className="customer-section">
//             <h3>✦ Customer Details</h3>
//             <p><strong>Name:</strong> {orderDetails.fullName}</p>
//             <p><strong>Email:</strong> {orderDetails.email}</p>
//             <p><strong>Phone:</strong> {orderDetails.phone}</p>
//             <p><strong>Address:</strong> {orderDetails.address}, {orderDetails.city}, {orderDetails.state} - {orderDetails.pincode}</p>
//           </div>
//           <table className="items-table">
//             <thead><tr><th>Item</th><th>Size</th><th>Quantity</th><th>Price</th><th>Total</th></tr></thead>
//             <tbody>
//               {orderDetails.items.map((item, idx) => (
//                 <tr key={idx}>
//                   <td>{item.name}</td>
//                   <td>{getItemSize(item)}</td>
//                   <td>{item.quantity}</td>
//                   <td>₹{item.price.toLocaleString()}</td>
//                   <td>₹{(item.price * item.quantity).toLocaleString()}</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//           <div className="total-section">
//             <p><strong>Subtotal:</strong> ₹{Math.round(effectiveSubtotal).toLocaleString()}</p>
//             <p><strong>GST (18%):</strong> ₹{Math.round(effectiveGst).toLocaleString()}</p>
//             <p><strong>Delivery Fee:</strong> ₹{deliveryFee.toLocaleString()}</p>
//             {couponDiscount > 0 && <p><strong>Coupon Discount ({couponCode}):</strong> -₹{Math.round(couponDiscount).toLocaleString()}</p>}
//             <h3>Total: ₹{Math.round(totalAmount).toLocaleString()}</h3>
//           </div>
//           <div className="thankyou">Thank you for choosing klashree Homz!</div>
//           <div className="footer">
//             <p><span className="brand">✦ klashree Homz</span> — Premium Furniture & Home Decor</p>
//             <p>For any queries, contact: support@klashreehomz.com | +91-1800-123-4567</p>
//             <p style={{ marginTop: "8px", fontSize: "11px" }}>Visit us: www.klashreehomz.com</p>
//           </div>
//         </div>
//       </div>

//       <div className="container mx-auto px-4 max-w-6xl py-6">
//         <button onClick={() => navigate("/products")} className="flex items-center gap-2 text-gray-600 hover:text-amber-600 transition mb-4">
//           <FiArrowLeft className="w-4 h-4" /><span>Back to Shopping</span>
//         </button>

//         <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/50 border border-amber-100/50 p-6 mb-6">
//           <div className="flex items-center gap-4 flex-wrap justify-between">
//             <div className="flex items-center gap-4">
//               <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
//                 <FiCheckCircle className="w-8 h-8 text-green-600" />
//               </div>
//               <div>
//                 <h1 className="text-2xl font-light text-gray-800">Order Confirmed!</h1>
//                 <p className="text-gray-500">Thank you for shopping with <span className="font-medium text-amber-700">klashree Homz</span></p>
//               </div>
//             </div>
//             <div className="flex gap-3 flex-wrap">
//               <button onClick={handlePrintInvoice} className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl hover:bg-amber-50 hover:border-amber-300 transition">
//                 <FiPrinter className="w-4 h-4" /><span className="text-sm">Print</span>
//               </button>
//               <button onClick={handleDownloadInvoice} className="flex items-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-xl hover:bg-amber-700 transition shadow-md shadow-amber-200/50">
//                 <FiDownload className="w-4 h-4" /><span className="text-sm">Download Invoice</span>
//               </button>
//               <button onClick={handleRefreshStatus} className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition border border-blue-200">
//                 <FiRefreshCw className="w-4 h-4" /><span className="text-sm">Refresh Status</span>
//               </button>
//               {!isCancelled && currentStatus !== "delivered" && orderDetails.awbNumber && (
//                 <button onClick={handleCancelOrder} disabled={cancelling} className={`flex items-center gap-2 px-4 py-2 rounded-xl transition ${cancelling ? "bg-gray-300 text-gray-500 cursor-not-allowed" : "bg-red-50 text-red-600 hover:bg-red-100 border border-red-200"}`}>
//                   {cancelling ? <span className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-red-600"></span> : <FiXCircle className="w-4 h-4" />}
//                   <span className="text-sm">{cancelling ? "Cancelling..." : "Cancel Order"}</span>
//                 </button>
//               )}
//             </div>
//           </div>
//         </div>

//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//           <div className="lg:col-span-2 space-y-6">
//             <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/30 border border-amber-100/50 p-6">
//               <div className="flex justify-between items-center flex-wrap gap-4 pb-4 border-b border-amber-100/50">
//                 <div><p className="text-xs text-gray-500 uppercase tracking-wider">Order ID</p><p className="font-mono text-lg font-bold text-gray-800">{orderId}</p></div>
//                 <div><p className="text-xs text-gray-500 uppercase tracking-wider">Order Date</p><p className="text-gray-800 font-medium">{formattedDate}</p></div>
//                 <div><p className="text-xs text-gray-500 uppercase tracking-wider">Payment Method</p><p className="text-gray-800 font-medium">{orderDetails.paymentMethod === "cod" ? "Cash on Delivery" : "Online Payment"}</p></div>
//               </div>
//               {orderDetails.awbNumber && (
//                 <div className="mt-4 p-4 bg-amber-50/50 rounded-xl border border-amber-100/50">
//                   <div className="flex flex-wrap items-center gap-6">
//                     <div><p className="text-xs text-gray-500">AWB Number</p><p className="font-mono text-base font-bold text-gray-800">{orderDetails.awbNumber}</p></div>
//                     <div><p className="text-xs text-gray-500">Shipment Status</p><span className={`px-3 py-1 rounded-full text-sm font-medium ${getShipmentStatusColor(orderDetails.shipmentStatus)}`}>{orderDetails.shipmentStatus?.replace(/_/g, " ") || "Pending"}</span></div>
//                     {orderDetails.trackingUrl && <a href={orderDetails.trackingUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm font-medium flex items-center gap-1"><FiTruck className="w-4 h-4" /> Track on Delhivery ↗</a>}
//                     {orderDetails.estimatedDelivery && <div className="ml-auto"><p className="text-xs text-gray-500">Estimated Delivery</p><p className="text-sm font-medium text-green-700">{formatDate(orderDetails.estimatedDelivery)}</p></div>}
//                   </div>
//                 </div>
//               )}
//               <div className="mt-6">
//                 <h3 className="font-semibold text-gray-800 mb-6 flex items-center gap-2"><span className="w-1 h-5 bg-amber-500 rounded-full"></span>Order Tracking{orderDetails.awbNumber && <span className="text-xs text-gray-400 ml-2">(auto-refreshes every 10s)</span>}</h3>
//                 <div className="relative">
//                   {steps.map((step, idx) => {
//                     const isCompleted = idx <= currentStepIndex;
//                     const isCurrent = idx === currentStepIndex;
//                     return (
//                       <div key={step.key} className="relative flex gap-4 mb-8 last:mb-0">
//                         <div className="relative z-10">
//                           <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${isCompleted ? "bg-amber-500 text-white shadow-lg shadow-amber-200/50" : "bg-gray-100 text-gray-400"} ${isCurrent ? "ring-4 ring-amber-100" : ""}`}>{step.icon}</div>
//                           {idx < steps.length - 1 && <div className={`absolute top-12 left-6 w-0.5 h-16 ${isCompleted ? "bg-amber-500" : "bg-gray-200"}`}></div>}
//                         </div>
//                         <div className="flex-1 pb-6">
//                           <div className="flex justify-between items-start">
//                             <div><p className={`font-semibold ${isCompleted ? "text-gray-800" : "text-gray-400"}`}>{step.label}</p><p className="text-xs text-gray-400 mt-1">{step.date}</p></div>
//                             {isCurrent && <span className="text-xs bg-amber-100 text-amber-700 px-3 py-1 rounded-full font-medium">Current</span>}
//                             {isCompleted && !isCurrent && <span className="text-xs text-green-600"><FiCheckCircle className="inline w-4 h-4" /> Done</span>}
//                           </div>
//                         </div>
//                       </div>
//                     );
//                   })}
//                 </div>
//               </div>
//             </div>

//             <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/30 border border-amber-100/50 overflow-hidden">
//               <div className="p-6 border-b border-amber-100/50"><h3 className="font-semibold text-gray-800 flex items-center gap-2"><span className="w-1 h-5 bg-amber-500 rounded-full"></span>Order Items ({orderDetails.items.length})</h3></div>
//               <div className="divide-y divide-gray-100">
//                 {orderDetails.items.map((item, idx) => {
//                   const imageUrl = getImageUrl(item.image || "");
//                   const sizeDisplay = getItemSize(item);
//                   return (
//                     <div key={idx} className="p-6 flex gap-4 hover:bg-amber-50/30 transition">
//                       <div className="w-20 h-20 bg-cream-50 rounded-xl flex items-center justify-center overflow-hidden border border-amber-100/30">
//                         <img src={imageUrl} alt={item.name} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = "https://via.placeholder.com/80x80?text=No+Image"; }} />
//                       </div>
//                       <div className="flex-1">
//                         <p className="font-semibold text-gray-800">{item.name}</p>
//                         <p className="text-sm text-gray-500 mt-1"><span className="font-medium">Size:</span> {sizeDisplay}</p>
//                         <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
//                         <p className="text-sm font-semibold text-amber-700 mt-1">₹{item.price.toLocaleString()}</p>
//                       </div>
//                       <div className="text-right"><p className="font-bold text-amber-700 text-lg">₹{(item.price * item.quantity).toLocaleString()}</p></div>
//                     </div>
//                   );
//                 })}
//               </div>
//             </div>
//           </div>

//           <div className="space-y-6">
//             <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/30 border border-amber-100/50 p-6">
//               <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2"><FiMapPin className="w-5 h-5 text-amber-500" />Delivery Address</h3>
//               <div className="space-y-2">
//                 <p className="font-semibold text-gray-800">{orderDetails.fullName}</p>
//                 <p className="text-gray-600 text-sm">{orderDetails.address}</p>
//                 <p className="text-gray-600 text-sm">{orderDetails.city}, {orderDetails.state} - {orderDetails.pincode}</p>
//                 <p className="text-gray-600 text-sm">📞 {orderDetails.phone}</p>
//                 <p className="text-gray-600 text-sm">✉️ {orderDetails.email}</p>
//               </div>
//             </div>

//             <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/30 border border-amber-100/50 p-6">
//               <h3 className="font-semibold text-gray-800 mb-4">Price Summary</h3>
//               <div className="space-y-3">
//                 <div className="flex justify-between text-sm"><span className="text-gray-600">Subtotal</span><span className="text-gray-800 font-medium">₹{Math.round(effectiveSubtotal).toLocaleString()}</span></div>
//                 <div className="flex justify-between text-sm"><span className="text-gray-600">Delivery Fee</span><span className="text-gray-800 font-medium">₹{deliveryFee.toLocaleString()}</span></div>
//                 <div className="flex justify-between text-sm"><span className="text-gray-600">GST (18%)</span><span className="text-gray-800 font-medium">₹{Math.round(effectiveGst).toLocaleString()}</span></div>
//                 {couponDiscount > 0 && <div className="flex justify-between text-sm text-green-600"><span>Coupon Discount ({couponCode})</span><span>-₹{Math.round(couponDiscount).toLocaleString()}</span></div>}
//                 <div className="border-t border-amber-100/50 pt-3 mt-3">
//                   <div className="flex justify-between"><span className="font-bold text-gray-800">Total Amount</span><span className="font-bold text-2xl text-amber-700">₹{Math.round(totalAmount).toLocaleString()}</span></div>
//                   <p className="text-xs text-green-600 mt-1">✓ Inclusive of all taxes</p>
//                 </div>
//               </div>
//             </div>

//             <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/30 border border-amber-100/50 p-6">
//               <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2"><FiCreditCard className="w-5 h-5 text-amber-500" />Payment Information</h3>
//               <div className="space-y-2">
//                 <div className="flex justify-between"><span className="text-gray-600">Method</span><span className="font-medium">{orderDetails.paymentMethod === "cod" ? "Cash on Delivery" : "Razorpay"}</span></div>
//                 <div className="flex justify-between"><span className="text-gray-600">Status</span><span className={`font-medium ${orderDetails.paymentMethod === "cod" ? "text-amber-600" : "text-green-600"}`}>{orderDetails.paymentMethod === "cod" ? "Pending" : "Paid"}</span></div>
//               </div>
//             </div>

//             <div className="bg-gradient-to-r from-amber-600 to-orange-600 rounded-3xl p-6 text-white shadow-xl shadow-amber-200/50">
//               <div className="flex items-center gap-2 mb-2"><FiHeart className="w-5 h-5" /><span className="font-bold text-lg">klashree Homz</span></div>
//               <h4 className="font-semibold text-lg mb-1">Need Help?</h4>
//               <p className="text-sm opacity-90 mb-4">Our team is here for you</p>
//               <div className="space-y-2 text-sm">
//                 <div className="flex items-center gap-2"><span>📞</span><span>+91 9818916932</span></div>
//                 <div className="flex items-center gap-2"><span>✉️</span><span>support@klashreehomz.com</span></div>
//               </div>
//             </div>
//           </div>
//         </div>

//         <div className="flex flex-wrap gap-4 mt-8">
//           <Link to="/products" className="flex-1 min-w-[150px] bg-gradient-to-r from-amber-600 to-orange-600 text-white py-3 rounded-xl text-sm font-semibold text-center hover:from-amber-700 hover:to-orange-700 transition shadow-lg shadow-amber-200/50">Continue Shopping</Link>
//           <Link to="/" className="flex-1 min-w-[150px] bg-gray-100 text-gray-700 py-3 rounded-xl text-sm font-semibold text-center hover:bg-gray-200 transition">Go to Homepage</Link>
//           <button onClick={handlePrintInvoice} className="flex-1 min-w-[150px] bg-gray-100 text-gray-700 py-3 rounded-xl text-sm font-semibold text-center hover:bg-gray-200 transition flex items-center justify-center gap-2"><FiPrinter className="w-4 h-4" /> Print Invoice</button>
//         </div>
//       </div>
//     </div>
//   );
// }











// src/pages/OrderSuccess.tsx
import { useEffect, useState, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { BASE_URL } from "../api/apiClient";
import apiClient from "../api/apiClient";
import {
  FiPrinter,
  FiDownload,
  FiCheckCircle,
  FiTruck,
  FiPackage,
  FiMapPin,
  FiCreditCard,
  FiArrowLeft,
  FiHeart,
  FiRefreshCw,
  FiXCircle,
} from "react-icons/fi";
import toast from "react-hot-toast";

interface OrderDetails {
  _id?: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: string;
  totalAmount?: number;
  total?: number;
  subtotal?: number;
  gst?: number;
  deliveryFee?: number;
  couponCode?: string | null;
  couponDiscount?: number;
  items: Array<{
    id?: number;
    productId?: string;
    name: string;
    price: number;
    quantity: number;
    image?: string;
    size?: string;
  }>;
  orderDate?: string;
  orderId?: string;
  orderStatus?: string;
  createdAt?: string;
  awbNumber?: string | null;
  shipmentStatus?: string;
  trackingUrl?: string | null;
  estimatedDelivery?: string | null;
}

type OrderStatus = "confirmed" | "accepted" | "shipped" | "delivered" | "cancelled" | "rejected";

export default function OrderSuccess() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentStatus, setCurrentStatus] = useState<OrderStatus>("confirmed");
  const [cancelling, setCancelling] = useState(false);
  const invoiceRef = useRef<HTMLDivElement>(null);

  const getImageUrl = (imagePath: string): string => {
    if (!imagePath) return "https://via.placeholder.com/80x80?text=No+Image";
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

  const fetchOrderFromBackend = async (orderId: string) => {
    try {
      const response = await apiClient.get(`/orders/${orderId}`);
      return response.data;
    } catch (error) {
      console.error("Failed to fetch order:", error);
      return null;
    }
  };

  // ---------- Print & Download ----------
  const handlePrintInvoice = () => {
    const printContent = invoiceRef.current;
    if (!printContent) return;
    const originalTitle = document.title;
    document.title = `Invoice_${orderDetails?.orderId || "order"}`;
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Invoice - ${orderDetails?.orderId || "Order"}</title>
            <style>
              body { font-family: 'Georgia', serif; padding: 40px; margin: 0; background: #faf8f5; }
              .invoice-container { max-width: 800px; margin: 0 auto; background: white; padding: 40px; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
              .header { text-align: center; margin-bottom: 30px; border-bottom: 3px solid #d4a373; padding-bottom: 25px; }
              .logo { font-size: 32px; font-weight: bold; color: #b8860b; letter-spacing: 2px; }
              .logo-sub { font-size: 12px; color: #8b7355; letter-spacing: 4px; margin-top: 4px; }
              .invoice-title { font-size: 22px; color: #5c4033; margin: 15px 0 5px; font-weight: normal; letter-spacing: 6px; }
              .order-info { background: #f8f4ef; padding: 18px; border-radius: 10px; margin-bottom: 20px; border-left: 4px solid #d4a373; }
              .info-row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; }
              .customer-section { background: #faf8f5; padding: 18px; border-radius: 10px; margin-bottom: 20px; border: 1px solid #e8dcc8; }
              .customer-section h3 { color: #5c4033; font-size: 16px; margin-bottom: 12px; letter-spacing: 2px; }
              .customer-section p { margin: 4px 0; font-size: 14px; color: #4a3728; }
              .items-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
              .items-table th { background: #d4a373; color: white; padding: 12px; text-align: left; font-weight: 600; }
              .items-table td { padding: 12px; border-bottom: 1px solid #e8dcc8; color: #4a3728; }
              .total-section { text-align: right; margin-top: 20px; padding-top: 20px; border-top: 2px solid #d4a373; }
              .total-section h3 { color: #b8860b; font-size: 24px; margin: 10px 0 0; }
              .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e8dcc8; font-size: 12px; color: #8b7355; }
              .footer .brand { color: #b8860b; font-weight: bold; font-size: 14px; }
              .thankyou { text-align: center; font-size: 18px; color: #5c4033; margin: 10px 0; font-style: italic; }
            </style>
          </head>
          <body>
            <div class="invoice-container">${printContent.innerHTML}</div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
      printWindow.close();
    }
    document.title = originalTitle;
  };

  const handleDownloadInvoice = () => {
    const invoiceContent = invoiceRef.current;
    if (!invoiceContent) return;
    const htmlContent = `<!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>Invoice_${orderDetails?.orderId || "order"}</title>
          <style>
            body { font-family: 'Georgia', serif; padding: 40px; max-width: 800px; margin: 0 auto; background: #faf8f5; }
            .invoice-container { background: white; padding: 40px; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 3px solid #d4a373; padding-bottom: 25px; }
            .logo { font-size: 32px; font-weight: bold; color: #b8860b; letter-spacing: 2px; }
            .logo-sub { font-size: 12px; color: #8b7355; letter-spacing: 4px; margin-top: 4px; }
            .invoice-title { font-size: 22px; color: #5c4033; margin: 15px 0 5px; font-weight: normal; letter-spacing: 6px; }
            .order-info { background: #f8f4ef; padding: 18px; border-radius: 10px; margin-bottom: 20px; border-left: 4px solid #d4a373; }
            .info-row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; }
            .customer-section { background: #faf8f5; padding: 18px; border-radius: 10px; margin-bottom: 20px; border: 1px solid #e8dcc8; }
            .customer-section h3 { color: #5c4033; font-size: 16px; margin-bottom: 12px; letter-spacing: 2px; }
            .customer-section p { margin: 4px 0; font-size: 14px; color: #4a3728; }
            .items-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            .items-table th { background: #d4a373; color: white; padding: 12px; text-align: left; font-weight: 600; }
            .items-table td { padding: 12px; border-bottom: 1px solid #e8dcc8; color: #4a3728; }
            .total-section { text-align: right; margin-top: 20px; padding-top: 20px; border-top: 2px solid #d4a373; }
            .total-section h3 { color: #b8860b; font-size: 24px; margin: 10px 0 0; }
            .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e8dcc8; font-size: 12px; color: #8b7355; }
            .footer .brand { color: #b8860b; font-weight: bold; font-size: 14px; }
            .thankyou { text-align: center; font-size: 18px; color: #5c4033; margin: 10px 0; font-style: italic; }
          </style>
        </head>
        <body>${invoiceContent.innerHTML}</body>
      </html>`;
    const blob = new Blob([htmlContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Invoice_${orderDetails?.orderId || "order"}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // ---------- Cancel Order ----------
  const handleCancelOrder = async () => {
    if (!orderDetails?._id) return;
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this order? This will also cancel the shipment if not yet delivered."
    );
    if (!confirmCancel) return;
    setCancelling(true);
    try {
      const response = await apiClient.delete(`/orders/${orderDetails._id}/cancel`);
      if (response.data.success) {
        toast.success("Order cancelled successfully!");
        const updatedOrder = await fetchOrderFromBackend(orderDetails._id);
        if (updatedOrder) {
          setOrderDetails(updatedOrder);
          setCurrentStatus(updatedOrder.orderStatus as OrderStatus || "confirmed");
        }
      } else {
        toast.error(response.data.message || "Failed to cancel order");
      }
    } catch (error: any) {
      console.error("Cancel error:", error);
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setCancelling(false);
    }
  };

  // ---------- Refresh Status ----------
  const handleRefreshStatus = async () => {
    if (!orderDetails?._id) return;
    toast.loading("Checking for updates...", { id: "status-refresh" });
    const updated = await fetchOrderFromBackend(orderDetails._id);
    if (updated) {
      const localOrder = localStorage.getItem("orderDetails");
      if (localOrder) {
        const localParsed = JSON.parse(localOrder);
        if (localParsed.items) {
          updated.items = updated.items.map((item: any, idx: number) => {
            const localItem = localParsed.items[idx];
            if (localItem && localItem.size && !item.size) {
              return { ...item, size: localItem.size };
            }
            return item;
          });
        }
      }
      setOrderDetails(updated);
      setCurrentStatus(updated.orderStatus as OrderStatus || "confirmed");
      toast.success("Status updated!", { id: "status-refresh" });
    } else {
      toast.error("Could not fetch latest status", { id: "status-refresh" });
    }
  };

  // ---------- Load Order ----------
  useEffect(() => {
    const loadOrder = async () => {
      setLoading(true);
      let orderId = id;
      let localOrder = null;
      const savedOrder = localStorage.getItem("orderDetails");
      if (savedOrder) {
        localOrder = JSON.parse(savedOrder);
        if (!orderId) {
          orderId = localOrder._id || localOrder.orderId;
        }
      }
      if (orderId) {
        const backendOrder = await fetchOrderFromBackend(orderId);
        if (backendOrder) {
          if (localOrder && localOrder.items) {
            backendOrder.items = backendOrder.items.map((item: any, idx: number) => {
              const localItem = localOrder.items[idx];
              if (localItem && localItem.size && !item.size) {
                return { ...item, size: localItem.size };
              }
              return item;
            });
          }
          setOrderDetails(backendOrder);
          setCurrentStatus(backendOrder.orderStatus as OrderStatus || "confirmed");
          setLoading(false);
          return;
        }
      }
      if (localOrder) {
        setOrderDetails(localOrder);
        setCurrentStatus(localOrder.orderStatus as OrderStatus || "confirmed");
        setLoading(false);
        return;
      }
      navigate("/products", { replace: true });
    };
    loadOrder();

    const interval = setInterval(() => {
      if (orderDetails?._id) {
        fetchOrderFromBackend(orderDetails._id).then((updatedOrder) => {
          if (updatedOrder && updatedOrder.orderStatus !== currentStatus) {
            const localOrder = localStorage.getItem("orderDetails");
            if (localOrder) {
              const localParsed = JSON.parse(localOrder);
              if (localParsed.items) {
                updatedOrder.items = updatedOrder.items.map((item: any, idx: number) => {
                  const localItem = localParsed.items[idx];
                  if (localItem && localItem.size && !item.size) {
                    return { ...item, size: localItem.size };
                  }
                  return item;
                });
              }
            }
            setOrderDetails(updatedOrder);
            setCurrentStatus(updatedOrder.orderStatus as OrderStatus);
          }
        });
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [navigate, id, orderDetails?._id, currentStatus]);

  // ---------- Helpers ----------
  const getShipmentStatusColor = (status?: string): string => {
    if (!status) return "bg-gray-100 text-gray-700";
    const colors: Record<string, string> = {
      pending: "bg-yellow-100 text-yellow-700",
      packed: "bg-indigo-100 text-indigo-700",
      picked: "bg-blue-100 text-blue-700",
      in_transit: "bg-purple-100 text-purple-700",
      out_for_delivery: "bg-orange-100 text-orange-700",
      delivered: "bg-green-100 text-green-700",
      cancelled: "bg-red-100 text-red-700",
    };
    return colors[status.toLowerCase()] || "bg-gray-100 text-gray-700";
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "N/A";
    try {
      return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    } catch {
      return "Invalid date";
    }
  };

  // ---------- Tracking Steps with Cancelled support ----------
  const getSteps = () => {
    const isCancelled = currentStatus === "cancelled" || currentStatus === "rejected";
    if (isCancelled) {
      return [
        { key: "confirmed", label: "Order Confirmed", icon: <FiCheckCircle className="w-5 h-5" />, date: formatDate(orderDetails?.createdAt || orderDetails?.orderDate), done: true },
        { key: "in_transit", label: "In Transit", icon: <FiTruck className="w-5 h-5" />, date: "1-2 days after confirmation", done: true },
        { key: "cancelled", label: "Cancelled", icon: <FiXCircle className="w-5 h-5" />, date: "Order cancelled", done: true, cancelled: true },
      ];
    }
    const stepIndex = (() => {
      const shipmentStatus = (orderDetails?.shipmentStatus || "").toLowerCase();
      if (shipmentStatus === "delivered") return 3;
      if (shipmentStatus === "out_for_delivery") return 2;
      if (shipmentStatus === "in_transit" || shipmentStatus === "shipped" || shipmentStatus === "picked") return 1;
      const orderStatus = (currentStatus || "").toLowerCase();
      if (orderStatus === "delivered") return 3;
      if (orderStatus === "shipped" || orderStatus === "processing" || orderStatus === "accepted") return 1;
      return 0;
    })();
    const baseSteps = [
      { key: "confirmed", label: "Order Confirmed", icon: <FiCheckCircle className="w-5 h-5" />, date: formatDate(orderDetails?.createdAt || orderDetails?.orderDate) },
      { key: "in_transit", label: "In Transit", icon: <FiTruck className="w-5 h-5" />, date: "1-2 days after confirmation" },
      { key: "out_for_delivery", label: "Out for Delivery", icon: <FiTruck className="w-5 h-5" />, date: "On delivery day" },
      { key: "delivered", label: "Delivered", icon: <FiPackage className="w-5 h-5" />, date: "Delivered to you" },
    ];
    return baseSteps.map((step, idx) => ({
      ...step,
      done: idx <= stepIndex,
    }));
  };

  // ---------- Render ----------
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-50 via-white to-amber-50/30 flex items-center justify-center pt-20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-600 mx-auto"></div>
          <p className="mt-3 text-sm font-medium text-gray-600">Loading your order...</p>
        </div>
      </div>
    );
  }

  if (!orderDetails) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-50 via-white to-amber-50/30 pt-20">
        <div className="h-32 md:h-36 lg:h-40"></div>
        <div className="container mx-auto px-4 max-w-6xl py-6 text-center">
          <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/50 p-12 border border-amber-100/50">
            <FiPackage className="w-20 h-20 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Order not found</p>
            <Link to="/products" className="inline-block mt-6 bg-amber-600 hover:bg-amber-700 text-white px-8 py-3 rounded-full transition shadow-lg shadow-amber-200/50">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const orderId = orderDetails.orderId || orderDetails._id || `KaLASHREE_ORD${Date.now()}`;
  const orderDate = orderDetails.orderDate || orderDetails.createdAt;
  const formattedDate = orderDate
    ? new Date(orderDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
    : new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  const totalAmount = orderDetails.totalAmount || orderDetails.total || 0;
  const subtotal = orderDetails.subtotal ?? totalAmount * 0.82;
  const gstAmount = orderDetails.gst ?? totalAmount * 0.18;
  const deliveryFee = orderDetails.deliveryFee ?? 100;
  const couponDiscount = orderDetails.couponDiscount || 0;
  const couponCode = orderDetails.couponCode || null;
  const effectiveSubtotal = orderDetails.subtotal ?? subtotal;
  const effectiveGst = orderDetails.gst ?? gstAmount;

  const isCancelled = currentStatus === "cancelled" || currentStatus === "rejected";

  const steps = getSteps();

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 via-white to-amber-50/30 pt-20">
      <div className="h-32 md:h-36 lg:h-40"></div>
      <div ref={invoiceRef} className="hidden">
        <div className="invoice-container">
          <div className="header">
            <div className="logo">✦ kalashree Homz</div>
            <div className="logo-sub">Premium Furniture & Home Decor</div>
            <div className="invoice-title">I N V O I C E</div>
          </div>
          <div className="order-info">
            <div className="info-row"><span><strong>Order ID:</strong> {orderId}</span><span><strong>Date:</strong> {formattedDate}</span></div>
            <div className="info-row"><span><strong>Payment Status:</strong> {orderDetails.paymentMethod === "cod" ? "Pending" : "Paid"}</span><span><strong>Order Status:</strong> {currentStatus}</span></div>
          </div>
          <div className="customer-section">
            <h3>✦ Customer Details</h3>
            <p><strong>Name:</strong> {orderDetails.fullName}</p>
            <p><strong>Email:</strong> {orderDetails.email}</p>
            <p><strong>Phone:</strong> {orderDetails.phone}</p>
            <p><strong>Address:</strong> {orderDetails.address}, {orderDetails.city}, {orderDetails.state} - {orderDetails.pincode}</p>
          </div>
          <table className="items-table">
            <thead><tr><th>Item</th><th>Size</th><th>Quantity</th><th>Price</th><th>Total</th></tr></thead>
            <tbody>
              {orderDetails.items.map((item, idx) => (
                <tr key={idx}>
                  <td>{item.name}</td>
                  <td>{getItemSize(item)}</td>
                  <td>{item.quantity}</td>
                  <td>₹{item.price.toLocaleString()}</td>
                  <td>₹{(item.price * item.quantity).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="total-section">
            <p><strong>Subtotal:</strong> ₹{Math.round(effectiveSubtotal).toLocaleString()}</p>
            <p><strong>GST (18%):</strong> ₹{Math.round(effectiveGst).toLocaleString()}</p>
            <p><strong>Delivery Fee:</strong> ₹{deliveryFee.toLocaleString()}</p>
            {couponDiscount > 0 && <p><strong>Coupon Discount ({couponCode}):</strong> -₹{Math.round(couponDiscount).toLocaleString()}</p>}
            <h3>Total: ₹{Math.round(totalAmount).toLocaleString()}</h3>
          </div>
          <div className="thankyou">Thank you for choosing klashree Homz!</div>
          <div className="footer">
            <p><span className="brand">✦ klashree Homz</span> — Premium Furniture & Home Decor</p>
            <p>For any queries, contact: support@klashreehomz.com | +91-1800-123-4567</p>
            <p style={{ marginTop: "8px", fontSize: "11px" }}>Visit us: www.klashreehomz.com</p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-6xl py-6">
        <button onClick={() => navigate("/products")} className="flex items-center gap-2 text-gray-600 hover:text-amber-600 transition mb-4">
          <FiArrowLeft className="w-4 h-4" /><span>Back to Shopping</span>
        </button>

        <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/50 border border-amber-100/50 p-6 mb-6">
          <div className="flex items-center gap-4 flex-wrap justify-between">
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center ${isCancelled ? 'bg-red-100' : 'bg-green-100'}`}>
                {isCancelled ? <FiXCircle className="w-8 h-8 text-red-600" /> : <FiCheckCircle className="w-8 h-8 text-green-600" />}
              </div>
              <div>
                <h1 className={`text-2xl font-light ${isCancelled ? 'text-red-600' : 'text-gray-800'}`}>
                  {isCancelled ? 'Order Cancelled' : 'Order Confirmed!'}
                </h1>
                <p className="text-gray-500">
                  {isCancelled ? 'Your order has been cancelled.' : 'Thank you for shopping with '}
                  {!isCancelled && <span className="font-medium text-amber-700">klashree Homz</span>}
                </p>
              </div>
            </div>
            <div className="flex gap-3 flex-wrap">
              {!isCancelled && (
                <>
                  <button onClick={handlePrintInvoice} className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl hover:bg-amber-50 hover:border-amber-300 transition">
                    <FiPrinter className="w-4 h-4" /><span className="text-sm">Print</span>
                  </button>
                  <button onClick={handleDownloadInvoice} className="flex items-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-xl hover:bg-amber-700 transition shadow-md shadow-amber-200/50">
                    <FiDownload className="w-4 h-4" /><span className="text-sm">Download Invoice</span>
                  </button>
                </>
              )}
              <button onClick={handleRefreshStatus} className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition border border-blue-200">
                <FiRefreshCw className="w-4 h-4" /><span className="text-sm">Refresh Status</span>
              </button>
              {!isCancelled && currentStatus !== "delivered" && orderDetails.awbNumber && (
                <button onClick={handleCancelOrder} disabled={cancelling} className={`flex items-center gap-2 px-4 py-2 rounded-xl transition ${cancelling ? "bg-gray-300 text-gray-500 cursor-not-allowed" : "bg-red-50 text-red-600 hover:bg-red-100 border border-red-200"}`}>
                  {cancelling ? <span className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-red-600"></span> : <FiXCircle className="w-4 h-4" />}
                  <span className="text-sm">{cancelling ? "Cancelling..." : "Cancel Order"}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/30 border border-amber-100/50 p-6">
              <div className="flex justify-between items-center flex-wrap gap-4 pb-4 border-b border-amber-100/50">
                <div><p className="text-xs text-gray-500 uppercase tracking-wider">Order ID</p><p className="font-mono text-lg font-bold text-gray-800">{orderId}</p></div>
                <div><p className="text-xs text-gray-500 uppercase tracking-wider">Order Date</p><p className="text-gray-800 font-medium">{formattedDate}</p></div>
                <div><p className="text-xs text-gray-500 uppercase tracking-wider">Payment Method</p><p className="text-gray-800 font-medium">{orderDetails.paymentMethod === "cod" ? "Cash on Delivery" : "Online Payment"}</p></div>
              </div>
              {orderDetails.awbNumber && (
                <div className="mt-4 p-4 bg-amber-50/50 rounded-xl border border-amber-100/50">
                  <div className="flex flex-wrap items-center gap-6">
                    <div><p className="text-xs text-gray-500">AWB Number</p><p className="font-mono text-base font-bold text-gray-800">{orderDetails.awbNumber}</p></div>
                    <div><p className="text-xs text-gray-500">Shipment Status</p><span className={`px-3 py-1 rounded-full text-sm font-medium ${getShipmentStatusColor(orderDetails.shipmentStatus)}`}>{orderDetails.shipmentStatus?.replace(/_/g, " ") || "Pending"}</span></div>
                    {orderDetails.trackingUrl && <a href={orderDetails.trackingUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm font-medium flex items-center gap-1"><FiTruck className="w-4 h-4" /> Track on Delhivery ↗</a>}
                    {orderDetails.estimatedDelivery && <div className="ml-auto"><p className="text-xs text-gray-500">Estimated Delivery</p><p className="text-sm font-medium text-green-700">{formatDate(orderDetails.estimatedDelivery)}</p></div>}
                  </div>
                </div>
              )}
              <div className="mt-6">
                <h3 className="font-semibold text-gray-800 mb-6 flex items-center gap-2">
                  <span className="w-1 h-5 bg-amber-500 rounded-full"></span>
                  Order Tracking
                  {orderDetails.awbNumber && !isCancelled && <span className="text-xs text-gray-400 ml-2">(auto-refreshes every 10s)</span>}
                  {isCancelled && <span className="text-xs text-red-500 ml-2">(Cancelled)</span>}
                </h3>
                <div className="relative">
                  {steps.map((step, idx) => {
                    const isDone = step.done;
                    const isCancelledStep = step.cancelled || false;
                    const isCurrent = idx === steps.length - 1 && isCancelledStep;
                    return (
                      <div key={step.key} className="relative flex gap-4 mb-8 last:mb-0">
                        <div className="relative z-10">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                            isCancelledStep
                              ? "bg-red-500 text-white shadow-lg shadow-red-200/50"
                              : isDone
                              ? "bg-amber-500 text-white shadow-lg shadow-amber-200/50"
                              : "bg-gray-100 text-gray-400"
                          } ${isCurrent ? "ring-4 ring-red-100" : ""}`}>
                            {step.icon}
                          </div>
                          {idx < steps.length - 1 && (
                            <div className={`absolute top-12 left-6 w-0.5 h-16 ${isDone ? (isCancelledStep ? "bg-red-500" : "bg-amber-500") : "bg-gray-200"}`}></div>
                          )}
                        </div>
                        <div className="flex-1 pb-6">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className={`font-semibold ${isCancelledStep ? "text-red-600" : isDone ? "text-gray-800" : "text-gray-400"}`}>
                                {step.label}
                              </p>
                              <p className="text-xs text-gray-400 mt-1">{step.date}</p>
                            </div>
                            {isCurrent && !isCancelledStep && <span className="text-xs bg-amber-100 text-amber-700 px-3 py-1 rounded-full font-medium">Current</span>}
                            {isCancelledStep && <span className="text-xs bg-red-100 text-red-700 px-3 py-1 rounded-full font-medium">Cancelled</span>}
                            {isDone && !isCurrent && !isCancelledStep && <span className="text-xs text-green-600"><FiCheckCircle className="inline w-4 h-4" /> Done</span>}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/30 border border-amber-100/50 overflow-hidden">
              <div className="p-6 border-b border-amber-100/50"><h3 className="font-semibold text-gray-800 flex items-center gap-2"><span className="w-1 h-5 bg-amber-500 rounded-full"></span>Order Items ({orderDetails.items.length})</h3></div>
              <div className="divide-y divide-gray-100">
                {orderDetails.items.map((item, idx) => {
                  const imageUrl = getImageUrl(item.image || "");
                  const sizeDisplay = getItemSize(item);
                  return (
                    <div key={idx} className="p-6 flex gap-4 hover:bg-amber-50/30 transition">
                      <div className="w-20 h-20 bg-cream-50 rounded-xl flex items-center justify-center overflow-hidden border border-amber-100/30">
                        <img src={imageUrl} alt={item.name} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = "https://via.placeholder.com/80x80?text=No+Image"; }} />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800">{item.name}</p>
                        <p className="text-sm text-gray-500 mt-1"><span className="font-medium">Size:</span> {sizeDisplay}</p>
                        <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                        <p className="text-sm font-semibold text-amber-700 mt-1">₹{item.price.toLocaleString()}</p>
                      </div>
                      <div className="text-right"><p className="font-bold text-amber-700 text-lg">₹{(item.price * item.quantity).toLocaleString()}</p></div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/30 border border-amber-100/50 p-6">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2"><FiMapPin className="w-5 h-5 text-amber-500" />Delivery Address</h3>
              <div className="space-y-2">
                <p className="font-semibold text-gray-800">{orderDetails.fullName}</p>
                <p className="text-gray-600 text-sm">{orderDetails.address}</p>
                <p className="text-gray-600 text-sm">{orderDetails.city}, {orderDetails.state} - {orderDetails.pincode}</p>
                <p className="text-gray-600 text-sm">📞 {orderDetails.phone}</p>
                <p className="text-gray-600 text-sm">✉️ {orderDetails.email}</p>
              </div>
            </div>

            <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/30 border border-amber-100/50 p-6">
              <h3 className="font-semibold text-gray-800 mb-4">Price Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm"><span className="text-gray-600">Subtotal</span><span className="text-gray-800 font-medium">₹{Math.round(effectiveSubtotal).toLocaleString()}</span></div>
                <div className="flex justify-between text-sm"><span className="text-gray-600">Delivery Fee</span><span className="text-gray-800 font-medium">₹{deliveryFee.toLocaleString()}</span></div>
                <div className="flex justify-between text-sm"><span className="text-gray-600">GST (18%)</span><span className="text-gray-800 font-medium">₹{Math.round(effectiveGst).toLocaleString()}</span></div>
                {couponDiscount > 0 && <div className="flex justify-between text-sm text-green-600"><span>Coupon Discount ({couponCode})</span><span>-₹{Math.round(couponDiscount).toLocaleString()}</span></div>}
                <div className="border-t border-amber-100/50 pt-3 mt-3">
                  <div className="flex justify-between"><span className="font-bold text-gray-800">Total Amount</span><span className="font-bold text-2xl text-amber-700">₹{Math.round(totalAmount).toLocaleString()}</span></div>
                  <p className="text-xs text-green-600 mt-1">✓ Inclusive of all taxes</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl shadow-xl shadow-amber-100/30 border border-amber-100/50 p-6">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2"><FiCreditCard className="w-5 h-5 text-amber-500" />Payment Information</h3>
              <div className="space-y-2">
                <div className="flex justify-between"><span className="text-gray-600">Method</span><span className="font-medium">{orderDetails.paymentMethod === "cod" ? "Cash on Delivery" : "Razorpay"}</span></div>
                <div className="flex justify-between"><span className="text-gray-600">Status</span><span className={`font-medium ${orderDetails.paymentMethod === "cod" ? "text-amber-600" : "text-green-600"}`}>{orderDetails.paymentMethod === "cod" ? "Pending" : "Paid"}</span></div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-amber-600 to-orange-600 rounded-3xl p-6 text-white shadow-xl shadow-amber-200/50">
              <div className="flex items-center gap-2 mb-2"><FiHeart className="w-5 h-5" /><span className="font-bold text-lg">klashree Homz</span></div>
              <h4 className="font-semibold text-lg mb-1">Need Help?</h4>
              <p className="text-sm opacity-90 mb-4">Our team is here for you</p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2"><span>📞</span><span>+91 9818916932</span></div>
                <div className="flex items-center gap-2"><span>✉️</span><span>support@klashreehomz.com</span></div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 mt-8">
          <Link to="/products" className="flex-1 min-w-[150px] bg-gradient-to-r from-amber-600 to-orange-600 text-white py-3 rounded-xl text-sm font-semibold text-center hover:from-amber-700 hover:to-orange-700 transition shadow-lg shadow-amber-200/50">Continue Shopping</Link>
          <Link to="/" className="flex-1 min-w-[150px] bg-gray-100 text-gray-700 py-3 rounded-xl text-sm font-semibold text-center hover:bg-gray-200 transition">Go to Homepage</Link>
          {!isCancelled && (
            <button onClick={handlePrintInvoice} className="flex-1 min-w-[150px] bg-gray-100 text-gray-700 py-3 rounded-xl text-sm font-semibold text-center hover:bg-gray-200 transition flex items-center justify-center gap-2"><FiPrinter className="w-4 h-4" /> Print Invoice</button>
          )}
        </div>
      </div>
    </div>
  );
}