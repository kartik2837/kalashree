
// import React, { useState, useEffect } from 'react';
// import Sidebar from '../../components/admin/Sidebar';
// import Header from '../../components/admin/Header';
// import { adminApi } from '../../api/adminApi';
// import { deliveryApi } from '../../api/deliveryApi';
// import {
//   FiEye,
//   FiPackage,
//   FiUser,
//   FiMapPin,
//   FiCreditCard,
//   FiCalendar,
//   FiDownload,
//   FiXCircle,
//   // ✅ FiTruck हटाया – unused
//   FiCheck,
//   FiX,
// } from 'react-icons/fi';
// import toast from 'react-hot-toast';

// interface OrderItem {
//   productId?: string;
//   name: string;
//   price: number;
//   quantity: number;
//   image?: string;
// }

// interface Order {
//   _id: string;
//   orderId?: string;
//   fullName?: string;
//   email?: string;
//   phone?: string;
//   address?: string;
//   city?: string;
//   state?: string;
//   pincode?: string;
//   totalAmount: number;
//   subtotal?: number;
//   gst?: number;
//   deliveryFee?: number;
//   couponCode?: string | null;
//   couponDiscount?: number;
//   paymentMethod: string;
//   paymentStatus: string;
//   orderStatus: string;
//   items: OrderItem[];
//   createdAt: string;
//   user?: { name?: string; email?: string };
//   awbNumber?: string | null;
//   shipmentStatus?: string;
//   trackingUrl?: string | null;
//   shipmentId?: string | null;
// }

// const OrdersList: React.FC = () => {
//   const [orders, setOrders] = useState<Order[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
//   const [filter, setFilter] = useState('all');
//   const [searchTerm, setSearchTerm] = useState('');

//   useEffect(() => {
//     fetchOrders();
//   }, []);

//   // Auto-refresh every 10 seconds
//   useEffect(() => {
//     const interval = setInterval(() => {
//       const hasActive = orders.some(
//         (o) => o.orderStatus === 'accepted' && o.shipmentStatus !== 'delivered'
//       );
//       if (hasActive) fetchOrders();
//     }, 10000);
//     return () => clearInterval(interval);
//   }, [orders]);

//   const fetchOrders = async (): Promise<void> => {
//     try {
//       setLoading(true);
//       const data = await adminApi.getOrders();
//       let ordersArray: Order[] = [];
//       if (Array.isArray(data)) {
//         ordersArray = data;
//       } else if (data && typeof data === 'object') {
//         const dataObj = data as Record<string, any>;
//         const possibleKeys = ['data', 'orders', 'results', 'items'];
//         for (const key of possibleKeys) {
//           if (Array.isArray(dataObj[key])) {
//             ordersArray = dataObj[key];
//             break;
//           }
//         }
//         if (ordersArray.length === 0) {
//           for (const key in dataObj) {
//             if (Array.isArray(dataObj[key])) {
//               ordersArray = dataObj[key];
//               break;
//             }
//           }
//         }
//       }
//       console.log(`✅ ${ordersArray.length} orders loaded`);
//       setOrders(ordersArray);
//     } catch (error) {
//       console.error('Fetch orders error:', error);
//       toast.error('Failed to fetch orders');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ✅ handleStatusChange हटाया – unused

//   const handleDownloadLabel = async (awb: string, order: Order) => {
//     if (!awb) return toast.error('No AWB number available');
//     try {
//       // ✅ Fixed: single object with all required fields
//       const response = await deliveryApi.generateLabel({
//         awb,
//         orderId: order.orderId,
//         fullName: order.fullName,
//         address: order.address,
//         city: order.city,
//         state: order.state,
//         pincode: order.pincode,
//         phone: order.phone,
//         items: order.items,
//         totalAmount: order.totalAmount,
//       });
//       const blob = new Blob([response.data as any], { type: 'application/pdf' });
//       const url = window.URL.createObjectURL(blob);
//       const a = document.createElement('a');
//       a.href = url;
//       a.download = `label_${awb}.pdf`;
//       a.click();
//       window.URL.revokeObjectURL(url);
//       toast.success('Label downloaded');
//     } catch (error: any) {
//       console.error('Label download error:', error);
//       toast.error(error?.message || 'Failed to generate label');
//     }
//   };

//   const handleCancelShipment = async (awb: string) => {
//     if (!awb) return toast.error('No AWB to cancel');
//     if (!confirm('Are you sure you want to cancel this shipment?')) return;
//     try {
//       await deliveryApi.cancelShipment(awb);
//       toast.success('Shipment cancelled');
//       fetchOrders();
//     } catch (error: any) {
//       console.error('Cancel shipment error:', error);
//       toast.error(error?.message || 'Failed to cancel shipment');
//     }
//   };

//   const handleAccept = async (id: string) => {
//     if (!window.confirm('Accept this order? AWB will be generated and tracking started.')) return;
//     try {
//       await adminApi.acceptOrder(id);
//       toast.success('Order accepted! AWB generated, tracking started.');
//       fetchOrders();
//     } catch (error) {
//       toast.error('Failed to accept order');
//     }
//   };

//   const handleReject = async (id: string) => {
//     if (!window.confirm('Reject this order?')) return;
//     try {
//       await adminApi.rejectOrder(id);
//       toast.success('Order rejected');
//       fetchOrders();
//     } catch (error) {
//       toast.error('Failed to reject order');
//     }
//   };

//   // ========== HELPERS ==========
//   const getStatusColor = (status: string) => {
//     const s = status?.toLowerCase() || '';
//     if (s === 'delivered') return 'bg-green-100 text-green-700';
//     if (s === 'shipped') return 'bg-blue-100 text-blue-700';
//     if (s === 'processing') return 'bg-yellow-100 text-yellow-700';
//     if (s === 'cancelled') return 'bg-red-100 text-red-700';
//     if (s === 'confirmed') return 'bg-purple-100 text-purple-700';
//     return 'bg-gray-100 text-gray-700';
//   };

//   const getShipmentStatusColor = (status: string) => {
//     const s = status?.toLowerCase() || '';
//     if (s === 'delivered') return 'bg-green-100 text-green-700';
//     if (s === 'out_for_delivery') return 'bg-orange-100 text-orange-700';
//     if (s === 'in_transit') return 'bg-blue-100 text-blue-700';
//     if (s === 'picked') return 'bg-purple-100 text-purple-700';
//     if (s === 'packed') return 'bg-indigo-100 text-indigo-700';
//     if (s === 'cancelled') return 'bg-red-100 text-red-700';
//     return 'bg-gray-100 text-gray-700';
//   };

//   const getPaymentColor = (status: string) => {
//     const s = status?.toLowerCase() || '';
//     if (s === 'paid') return 'bg-green-100 text-green-700';
//     if (s === 'pending') return 'bg-yellow-100 text-yellow-700';
//     if (s === 'failed') return 'bg-red-100 text-red-700';
//     return 'bg-gray-100 text-gray-700';
//   };

//   const formatDate = (d: string) => {
//     try {
//       return new Date(d).toLocaleDateString('en-IN', {
//         day: 'numeric',
//         month: 'short',
//         year: 'numeric',
//       });
//     } catch {
//       return 'Invalid date';
//     }
//   };

//   const formatAmount = (amount: number | undefined | null) => {
//     return Math.round(amount || 0).toLocaleString('en-IN');
//   };

//   const filteredOrders = orders.filter((order) => {
//     if (filter !== 'all' && (order.orderStatus || '').toLowerCase() !== filter) return false;
//     if (searchTerm) {
//       const s = searchTerm.toLowerCase();
//       return (
//         (order.orderId || '').toLowerCase().includes(s) ||
//         (order.fullName || '').toLowerCase().includes(s) ||
//         (order.email || '').toLowerCase().includes(s) ||
//         (order.awbNumber || '').toLowerCase().includes(s)
//       );
//     }
//     return true;
//   });

//   const totalOrders = orders.length;
//   const pendingPayment = orders.filter((o) => o.paymentStatus === 'Pending').length;
//   const paidOrders = orders.filter((o) => o.paymentStatus === 'Paid').length;
//   const deliveredOrders = orders.filter((o) => o.orderStatus === 'Delivered').length;

//   return (
//     <div className="flex bg-gray-50">
//       <Sidebar />
//       <div className="flex-1 ml-64">
//         <Header />
//         <div className="p-6">
//           {/* Header */}
//           <div className="mb-8 flex flex-wrap items-center justify-between">
//             <div>
//               <h1 className="text-3xl font-bold text-gray-800">📦 Orders</h1>
//               <p className="text-base text-gray-500 mt-1">Manage all customer orders</p>
//             </div>
//             <div className="flex items-center gap-3">
//               <span className="text-base font-medium text-gray-600">Total: {totalOrders}</span>
//             </div>
//           </div>

//           {/* Stats Cards */}
//           <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
//             <div className="bg-white rounded-2xl shadow-md p-6 border-l-4 border-orange-500">
//               <p className="text-sm text-gray-400 uppercase tracking-wide">Total Orders</p>
//               <p className="text-3xl font-bold text-gray-800">{totalOrders}</p>
//             </div>
//             <div className="bg-white rounded-2xl shadow-md p-6 border-l-4 border-yellow-500">
//               <p className="text-sm text-gray-400 uppercase tracking-wide">Pending Payment</p>
//               <p className="text-3xl font-bold text-yellow-600">{pendingPayment}</p>
//             </div>
//             <div className="bg-white rounded-2xl shadow-md p-6 border-l-4 border-green-500">
//               <p className="text-sm text-gray-400 uppercase tracking-wide">Paid Orders</p>
//               <p className="text-3xl font-bold text-green-600">{paidOrders}</p>
//             </div>
//             <div className="bg-white rounded-2xl shadow-md p-6 border-l-4 border-blue-500">
//               <p className="text-sm text-gray-400 uppercase tracking-wide">Delivered</p>
//               <p className="text-3xl font-bold text-blue-600">{deliveredOrders}</p>
//             </div>
//           </div>

//           {/* Filters */}
//           <div className="bg-white rounded-2xl shadow-md p-5 mb-8 flex flex-wrap gap-4 items-center justify-between">
//             <div className="flex flex-wrap gap-2">
//               {['all', 'confirmed', 'accepted', 'processing', 'shipped', 'delivered'].map((st) => (
//                 <button
//                   key={st}
//                   onClick={() => setFilter(st)}
//                   className={`px-5 py-2.5 rounded-full text-base font-medium transition ${
//                     filter === st
//                       ? 'bg-orange-500 text-white shadow-md'
//                       : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
//                   }`}
//                 >
//                   {st === 'all' ? 'All' : st.charAt(0).toUpperCase() + st.slice(1)}
//                 </button>
//               ))}
//             </div>
//             <div className="relative w-80">
//               <input
//                 type="text"
//                 placeholder="Search by order ID, AWB, name..."
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="w-full pl-12 pr-4 py-2.5 border border-gray-300 rounded-full text-base focus:outline-none focus:ring-2 focus:ring-orange-500"
//               />
//               <svg
//                 className="absolute left-4 top-3 w-5 h-5 text-gray-400"
//                 fill="none"
//                 stroke="currentColor"
//                 viewBox="0 0 24 24"
//               >
//                 <path
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   strokeWidth={2}
//                   d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
//                 />
//               </svg>
//             </div>
//           </div>

//           {/* Orders Cards */}
//           <div className="space-y-6">
//             {loading ? (
//               <div className="text-center py-16 text-gray-500 text-lg">Loading orders...</div>
//             ) : filteredOrders.length === 0 ? (
//               <div className="text-center py-16 text-gray-500 text-lg">No orders found</div>
//             ) : (
//               filteredOrders.map((order) => (
//                 <div
//                   key={order._id}
//                   className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition p-6 border border-gray-100"
//                 >
//                   <div className="flex flex-wrap items-start justify-between gap-5">
//                     <div className="flex-1 min-w-0 space-y-3">
//                       {/* Row 1: Order ID + Status Badges */}
//                       <div className="flex flex-wrap items-center gap-3">
//                         <span className="text-lg font-mono font-bold text-gray-800">
//                           {order.orderId || order._id.slice(-8)}
//                         </span>
//                         <span
//                           className={`px-3 py-1.5 rounded-full text-sm font-medium ${getStatusColor(
//                             order.orderStatus
//                           )}`}
//                         >
//                           {order.orderStatus || 'Confirmed'}
//                         </span>
//                         {order.awbNumber && (
//                           <span className="text-sm font-mono bg-gray-100 px-3 py-1.5 rounded-md text-gray-700">
//                             AWB: {order.awbNumber}
//                           </span>
//                         )}
//                         {order.shipmentStatus && (
//                           <span
//                             className={`px-3 py-1.5 rounded-full text-sm font-medium ${getShipmentStatusColor(
//                               order.shipmentStatus
//                             )}`}
//                           >
//                             {order.shipmentStatus.replace(/_/g, ' ')}
//                           </span>
//                         )}
//                       </div>

//                       {/* Row 2: Customer Info */}
//                       <div className="flex flex-wrap items-center gap-4 text-base text-gray-600">
//                         <span className="flex items-center gap-1.5">
//                           <FiUser className="w-5 h-5" /> {order.fullName || 'Guest'}
//                         </span>
//                         <span>{order.email || ''}</span>
//                         <span>{order.phone || ''}</span>
//                         <span className="flex items-center gap-1.5">
//                           <FiCalendar className="w-5 h-5" /> {formatDate(order.createdAt)}
//                         </span>
//                       </div>

//                       {/* Row 3: Amount & Payment */}
//                       <div className="flex flex-wrap items-center gap-4 text-base">
//                         <span className="text-xl font-bold text-orange-600">
//                           ₹{formatAmount(order.totalAmount)}
//                         </span>
//                         <span className="text-sm text-gray-500">
//                           {order.items?.length || 0} items
//                         </span>
//                         <span className="text-sm text-gray-500">
//                           {order.paymentMethod === 'cod' ? 'COD' : 'Online'}
//                         </span>
//                         <span
//                           className={`px-3 py-1.5 rounded-full text-sm font-medium ${getPaymentColor(
//                             order.paymentStatus
//                           )}`}
//                         >
//                           {order.paymentStatus || 'Pending'}
//                         </span>
//                       </div>
//                     </div>

//                     {/* Actions */}
//                     <div className="flex flex-wrap items-center gap-2">
//                       {order.orderStatus === 'confirmed' && (
//                         <div className="flex gap-2">
//                           <button
//                             onClick={() => handleAccept(order._id)}
//                             className="px-5 py-2.5 bg-green-600 text-white rounded-xl text-base font-semibold hover:bg-green-700 transition flex items-center gap-2 shadow-md"
//                           >
//                             <FiCheck className="w-5 h-5" /> Accept
//                           </button>
//                           <button
//                             onClick={() => handleReject(order._id)}
//                             className="px-5 py-2.5 bg-red-600 text-white rounded-xl text-base font-semibold hover:bg-red-700 transition flex items-center gap-2 shadow-md"
//                           >
//                             <FiX className="w-5 h-5" /> Reject
//                           </button>
//                         </div>
//                       )}
//                       {order.awbNumber && (
//                         <>
//                           <button
//                             onClick={() => handleDownloadLabel(order.awbNumber!, order)}
//                             className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition shadow-md"
//                             title="Download Label"
//                           >
//                             <FiDownload className="w-6 h-6" />
//                           </button>
//                           {order.shipmentStatus !== 'delivered' &&
//                             order.shipmentStatus !== 'cancelled' && (
//                               <button
//                                 onClick={() => handleCancelShipment(order.awbNumber!)}
//                                 className="p-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition shadow-md"
//                                 title="Cancel Shipment"
//                               >
//                                 <FiXCircle className="w-6 h-6" />
//                               </button>
//                             )}
//                         </>
//                       )}
//                       <button
//                         onClick={() => setSelectedOrder(order)}
//                         className="p-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition shadow-md"
//                         title="View Details"
//                       >
//                         <FiEye className="w-6 h-6" />
//                       </button>
//                     </div>
//                   </div>
//                 </div>
//               ))
//             )}
//           </div>
//         </div>
//       </div>

//       {/* Order Details Modal */}
//       {selectedOrder && (
//         <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
//             <div className="sticky top-0 bg-white border-b p-6 flex justify-between items-center">
//               <div>
//                 <h2 className="text-2xl font-bold text-gray-800">
//                   Order #{selectedOrder.orderId || selectedOrder._id.slice(-8)}
//                 </h2>
//                 <p className="text-base text-gray-500">{formatDate(selectedOrder.createdAt)}</p>
//               </div>
//               <button
//                 onClick={() => setSelectedOrder(null)}
//                 className="p-3 hover:bg-gray-100 rounded-full transition"
//               >
//                 <FiXCircle className="w-7 h-7 text-gray-500" />
//               </button>
//             </div>
//             <div className="p-8 space-y-6">
//               {/* Status Bar */}
//               <div className="flex flex-wrap items-center gap-6 bg-gray-50 rounded-2xl p-6">
//                 <div>
//                   <span className="text-sm text-gray-500">Order Status</span>
//                   <p
//                     className={`text-lg font-semibold ${getStatusColor(
//                       selectedOrder.orderStatus
//                     )} inline-block px-4 py-1.5 rounded-full`}
//                   >
//                     {selectedOrder.orderStatus || 'Confirmed'}
//                   </p>
//                 </div>
//                 {selectedOrder.awbNumber && (
//                   <>
//                     <div>
//                       <span className="text-sm text-gray-500">AWB</span>
//                       <p className="text-lg font-mono font-bold text-gray-800">
//                         {selectedOrder.awbNumber}
//                       </p>
//                     </div>
//                     <div>
//                       <span className="text-sm text-gray-500">Shipment</span>
//                       <p
//                         className={`text-lg font-medium ${getShipmentStatusColor(
//                           selectedOrder.shipmentStatus || ''
//                         )} inline-block px-4 py-1.5 rounded-full`}
//                       >
//                         {selectedOrder.shipmentStatus?.replace(/_/g, ' ') || 'Pending'}
//                       </p>
//                     </div>
//                     {selectedOrder.trackingUrl && (
//                       <a
//                         href={selectedOrder.trackingUrl}
//                         target="_blank"
//                         rel="noopener noreferrer"
//                         className="text-blue-600 hover:underline text-lg"
//                       >
//                         Track ↗
//                       </a>
//                     )}
//                   </>
//                 )}
//                 <div className="ml-auto">
//                   <span className="text-sm text-gray-500">Total</span>
//                   <p className="text-3xl font-bold text-orange-600">
//                     ₹{formatAmount(selectedOrder.totalAmount)}
//                   </p>
//                 </div>
//               </div>

//               {/* Actions */}
//               {selectedOrder.awbNumber && (
//                 <div className="flex flex-wrap gap-4">
//                   <button
//                     onClick={() => handleDownloadLabel(selectedOrder.awbNumber!, selectedOrder)}
//                     className="bg-amber-600 text-white px-6 py-3 rounded-2xl text-lg font-semibold hover:bg-amber-700 transition flex items-center gap-3 shadow-md"
//                   >
//                     <FiDownload className="w-6 h-6" /> Download Label
//                   </button>
//                 </div>
//               )}

//               {/* Customer & Address */}
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                 <div className="bg-gray-50 rounded-2xl p-6">
//                   <h4 className="text-lg font-semibold text-gray-700 flex items-center gap-3 mb-4">
//                     <FiUser className="w-6 h-6" /> Customer
//                   </h4>
//                   <p className="text-lg font-medium">{selectedOrder.fullName || 'Guest'}</p>
//                   <p className="text-base text-gray-600">{selectedOrder.email}</p>
//                   <p className="text-base text-gray-600">{selectedOrder.phone}</p>
//                 </div>
//                 <div className="bg-gray-50 rounded-2xl p-6">
//                   <h4 className="text-lg font-semibold text-gray-700 flex items-center gap-3 mb-4">
//                     <FiMapPin className="w-6 h-6" /> Shipping
//                   </h4>
//                   <p className="text-base">{selectedOrder.address}</p>
//                   <p className="text-base">
//                     {selectedOrder.city}, {selectedOrder.state} - {selectedOrder.pincode}
//                   </p>
//                 </div>
//               </div>

//               {/* Items */}
//               <div>
//                 <h4 className="text-lg font-semibold text-gray-700 flex items-center gap-3 mb-4">
//                   <FiPackage className="w-6 h-6" /> Items ({selectedOrder.items?.length || 0})
//                 </h4>
//                 <div className="space-y-3">
//                   {selectedOrder.items?.map((item, idx) => (
//                     <div key={idx} className="flex items-center gap-4 bg-gray-50 p-4 rounded-2xl">
//                       <img
//                         src={item.image || 'https://via.placeholder.com/64'}
//                         alt={item.name}
//                         className="w-16 h-16 object-cover rounded-xl border border-gray-200"
//                       />
//                       <div className="flex-1">
//                         <p className="text-base font-medium">{item.name}</p>
//                         <p className="text-sm text-gray-500">
//                           Qty: {item.quantity} × ₹{item.price}
//                         </p>
//                       </div>
//                       <span className="text-lg font-semibold text-orange-600">
//                         ₹{(item.price * item.quantity).toLocaleString()}
//                       </span>
//                     </div>
//                   ))}
//                 </div>
//               </div>

//               {/* Payment Summary */}
//               <div className="bg-gray-50 rounded-2xl p-6">
//                 <h4 className="text-lg font-semibold text-gray-700 flex items-center gap-3 mb-4">
//                   <FiCreditCard className="w-6 h-6" /> Payment Summary
//                 </h4>
//                 <div className="grid grid-cols-2 gap-3 text-base">
//                   <span>Subtotal: ₹{formatAmount(selectedOrder.subtotal)}</span>
//                   <span>Delivery: ₹{formatAmount(selectedOrder.deliveryFee)}</span>
//                   <span>GST: ₹{formatAmount(selectedOrder.gst)}</span>
//                   {selectedOrder.couponDiscount && selectedOrder.couponDiscount > 0 && (
//                     <span className="text-green-600">
//                       Coupon: -₹{formatAmount(selectedOrder.couponDiscount)}
//                     </span>
//                   )}
//                   <span className="col-span-2 text-xl font-bold text-orange-600">
//                     Total: ₹{formatAmount(selectedOrder.totalAmount)}
//                   </span>
//                 </div>
//               </div>
//             </div>
//             <div className="sticky bottom-0 bg-white border-t p-6 flex justify-end gap-4">
//               <button
//                 onClick={() => setSelectedOrder(null)}
//                 className="px-6 py-3 bg-gray-200 rounded-2xl text-lg font-medium hover:bg-gray-300 transition"
//               >
//                 Close
//               </button>
//               <button
//                 onClick={() => window.print()}
//                 className="px-6 py-3 bg-orange-500 text-white rounded-2xl text-lg font-medium hover:bg-orange-600 transition shadow-md"
//               >
//                 Print Order
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default OrdersList;



// import React, { useState, useEffect } from 'react';
// import Sidebar from '../../components/admin/Sidebar';
// import Header from '../../components/admin/Header';
// import { adminApi } from '../../api/adminApi';
// import { deliveryApi } from '../../api/deliveryApi';
// import {
//   FiEye,
//   FiPackage,
//   FiUser,
//   FiMapPin,
//   FiCreditCard,
//   FiCalendar,
//   FiDownload,
//   FiXCircle,
//   FiCheck,
//   FiX,
// } from 'react-icons/fi';
// import toast from 'react-hot-toast';

// interface OrderItem {
//   productId?: string;
//   name: string;
//   price: number;
//   quantity: number;
//   image?: string;
// }

// interface Order {
//   _id: string;
//   orderId?: string;
//   fullName?: string;
//   email?: string;
//   phone?: string;
//   address?: string;
//   city?: string;
//   state?: string;
//   pincode?: string;
//   totalAmount: number;
//   subtotal?: number;
//   gst?: number;
//   deliveryFee?: number;
//   couponCode?: string | null;
//   couponDiscount?: number;
//   paymentMethod: string;
//   paymentStatus: string;
//   orderStatus: string;
//   items: OrderItem[];
//   createdAt: string;
//   user?: { name?: string; email?: string };
//   awbNumber?: string | null;
//   shipmentStatus?: string;
//   trackingUrl?: string | null;
//   shipmentId?: string | null;
// }

// const OrdersList: React.FC = () => {
//   const [orders, setOrders] = useState<Order[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
//   const [filter, setFilter] = useState('all');
//   const [searchTerm, setSearchTerm] = useState('');

//   useEffect(() => {
//     fetchOrders();
//   }, []);

//   useEffect(() => {
//     const interval = setInterval(() => {
//       const hasActive = orders.some(
//         (o) => o.orderStatus === 'accepted' && o.shipmentStatus !== 'delivered'
//       );
//       if (hasActive) fetchOrders();
//     }, 10000);
//     return () => clearInterval(interval);
//   }, [orders]);

//   const fetchOrders = async (): Promise<void> => {
//     try {
//       setLoading(true);
//       const data = await adminApi.getOrders();
//       let ordersArray: Order[] = [];
//       if (Array.isArray(data)) {
//         ordersArray = data;
//       } else if (data && typeof data === 'object') {
//         const dataObj = data as Record<string, any>;
//         const possibleKeys = ['data', 'orders', 'results', 'items'];
//         for (const key of possibleKeys) {
//           if (Array.isArray(dataObj[key])) {
//             ordersArray = dataObj[key];
//             break;
//           }
//         }
//         if (ordersArray.length === 0) {
//           for (const key in dataObj) {
//             if (Array.isArray(dataObj[key])) {
//               ordersArray = dataObj[key];
//               break;
//             }
//           }
//         }
//       }
//       console.log(`✅ ${ordersArray.length} orders loaded`);
//       setOrders(ordersArray);
//     } catch (error) {
//       console.error('Fetch orders error:', error);
//       toast.error('Failed to fetch orders');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ✅ FIXED: एक ही object पास करें – दो arguments नहीं
//   const handleDownloadLabel = async (awb: string, order: Order) => {
//     if (!awb) return toast.error('No AWB number available');
//     try {
//       const response = await deliveryApi.generateLabel({
//         awb,
//         orderId: order.orderId,
//         fullName: order.fullName,
//         address: order.address,
//         city: order.city,
//         state: order.state,
//         pincode: order.pincode,
//         phone: order.phone,
//         items: order.items,
//         totalAmount: order.totalAmount,
//       });
//       const blob = new Blob([response.data as any], { type: 'application/pdf' });
//       const url = window.URL.createObjectURL(blob);
//       const a = document.createElement('a');
//       a.href = url;
//       a.download = `label_${awb}.pdf`;
//       a.click();
//       window.URL.revokeObjectURL(url);
//       toast.success('Label downloaded');
//     } catch (error: any) {
//       console.error('Label download error:', error);
//       toast.error(error?.message || 'Failed to generate label');
//     }
//   };

//   const handleCancelShipment = async (awb: string) => {
//     if (!awb) return toast.error('No AWB to cancel');
//     if (!confirm('Are you sure you want to cancel this shipment?')) return;
//     try {
//       await deliveryApi.cancelShipment(awb);
//       toast.success('Shipment cancelled');
//       fetchOrders();
//     } catch (error: any) {
//       console.error('Cancel shipment error:', error);
//       toast.error(error?.message || 'Failed to cancel shipment');
//     }
//   };

//   const handleAccept = async (id: string) => {
//     if (!window.confirm('Accept this order? AWB will be generated and tracking started.')) return;
//     try {
//       await adminApi.acceptOrder(id);
//       toast.success('Order accepted! AWB generated, tracking started.');
//       fetchOrders();
//     } catch (error) {
//       toast.error('Failed to accept order');
//     }
//   };

//   const handleReject = async (id: string) => {
//     if (!window.confirm('Reject this order?')) return;
//     try {
//       await adminApi.rejectOrder(id);
//       toast.success('Order rejected');
//       fetchOrders();
//     } catch (error) {
//       toast.error('Failed to reject order');
//     }
//   };

//   const getStatusColor = (status: string) => {
//     const s = status?.toLowerCase() || '';
//     if (s === 'delivered') return 'bg-green-100 text-green-700';
//     if (s === 'shipped') return 'bg-blue-100 text-blue-700';
//     if (s === 'processing') return 'bg-yellow-100 text-yellow-700';
//     if (s === 'cancelled') return 'bg-red-100 text-red-700';
//     if (s === 'confirmed') return 'bg-purple-100 text-purple-700';
//     return 'bg-gray-100 text-gray-700';
//   };

//   const getShipmentStatusColor = (status: string) => {
//     const s = status?.toLowerCase() || '';
//     if (s === 'delivered') return 'bg-green-100 text-green-700';
//     if (s === 'out_for_delivery') return 'bg-orange-100 text-orange-700';
//     if (s === 'in_transit') return 'bg-blue-100 text-blue-700';
//     if (s === 'picked') return 'bg-purple-100 text-purple-700';
//     if (s === 'packed') return 'bg-indigo-100 text-indigo-700';
//     if (s === 'cancelled') return 'bg-red-100 text-red-700';
//     return 'bg-gray-100 text-gray-700';
//   };

//   const getPaymentColor = (status: string) => {
//     const s = status?.toLowerCase() || '';
//     if (s === 'paid') return 'bg-green-100 text-green-700';
//     if (s === 'pending') return 'bg-yellow-100 text-yellow-700';
//     if (s === 'failed') return 'bg-red-100 text-red-700';
//     return 'bg-gray-100 text-gray-700';
//   };

//   const formatDate = (d: string) => {
//     try {
//       return new Date(d).toLocaleDateString('en-IN', {
//         day: 'numeric',
//         month: 'short',
//         year: 'numeric',
//       });
//     } catch {
//       return 'Invalid date';
//     }
//   };

//   const formatAmount = (amount: number | undefined | null) => {
//     return Math.round(amount || 0).toLocaleString('en-IN');
//   };

//   const filteredOrders = orders.filter((order) => {
//     if (filter !== 'all' && (order.orderStatus || '').toLowerCase() !== filter) return false;
//     if (searchTerm) {
//       const s = searchTerm.toLowerCase();
//       return (
//         (order.orderId || '').toLowerCase().includes(s) ||
//         (order.fullName || '').toLowerCase().includes(s) ||
//         (order.email || '').toLowerCase().includes(s) ||
//         (order.awbNumber || '').toLowerCase().includes(s)
//       );
//     }
//     return true;
//   });

//   const totalOrders = orders.length;
//   const pendingPayment = orders.filter((o) => o.paymentStatus === 'Pending').length;
//   const paidOrders = orders.filter((o) => o.paymentStatus === 'Paid').length;
//   const deliveredOrders = orders.filter((o) => o.orderStatus === 'Delivered').length;

//   return (
//     <div className="flex bg-gray-50">
//       <Sidebar />
//       <div className="flex-1 ml-64">
//         <Header />
//         <div className="p-6">
//           <div className="mb-8 flex flex-wrap items-center justify-between">
//             <div>
//               <h1 className="text-3xl font-bold text-gray-800">📦 Orders</h1>
//               <p className="text-base text-gray-500 mt-1">Manage all customer orders</p>
//             </div>
//             <div className="flex items-center gap-3">
//               <span className="text-base font-medium text-gray-600">Total: {totalOrders}</span>
//             </div>
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
//             <div className="bg-white rounded-2xl shadow-md p-6 border-l-4 border-orange-500">
//               <p className="text-sm text-gray-400 uppercase tracking-wide">Total Orders</p>
//               <p className="text-3xl font-bold text-gray-800">{totalOrders}</p>
//             </div>
//             <div className="bg-white rounded-2xl shadow-md p-6 border-l-4 border-yellow-500">
//               <p className="text-sm text-gray-400 uppercase tracking-wide">Pending Payment</p>
//               <p className="text-3xl font-bold text-yellow-600">{pendingPayment}</p>
//             </div>
//             <div className="bg-white rounded-2xl shadow-md p-6 border-l-4 border-green-500">
//               <p className="text-sm text-gray-400 uppercase tracking-wide">Paid Orders</p>
//               <p className="text-3xl font-bold text-green-600">{paidOrders}</p>
//             </div>
//             <div className="bg-white rounded-2xl shadow-md p-6 border-l-4 border-blue-500">
//               <p className="text-sm text-gray-400 uppercase tracking-wide">Delivered</p>
//               <p className="text-3xl font-bold text-blue-600">{deliveredOrders}</p>
//             </div>
//           </div>

//           <div className="bg-white rounded-2xl shadow-md p-5 mb-8 flex flex-wrap gap-4 items-center justify-between">
//             <div className="flex flex-wrap gap-2">
//               {['all', 'confirmed', 'accepted', 'processing', 'shipped', 'delivered'].map((st) => (
//                 <button
//                   key={st}
//                   onClick={() => setFilter(st)}
//                   className={`px-5 py-2.5 rounded-full text-base font-medium transition ${
//                     filter === st
//                       ? 'bg-orange-500 text-white shadow-md'
//                       : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
//                   }`}
//                 >
//                   {st === 'all' ? 'All' : st.charAt(0).toUpperCase() + st.slice(1)}
//                 </button>
//               ))}
//             </div>
//             <div className="relative w-80">
//               <input
//                 type="text"
//                 placeholder="Search by order ID, AWB, name..."
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="w-full pl-12 pr-4 py-2.5 border border-gray-300 rounded-full text-base focus:outline-none focus:ring-2 focus:ring-orange-500"
//               />
//               <svg
//                 className="absolute left-4 top-3 w-5 h-5 text-gray-400"
//                 fill="none"
//                 stroke="currentColor"
//                 viewBox="0 0 24 24"
//               >
//                 <path
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   strokeWidth={2}
//                   d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
//                 />
//               </svg>
//             </div>
//           </div>

//           <div className="space-y-6">
//             {loading ? (
//               <div className="text-center py-16 text-gray-500 text-lg">Loading orders...</div>
//             ) : filteredOrders.length === 0 ? (
//               <div className="text-center py-16 text-gray-500 text-lg">No orders found</div>
//             ) : (
//               filteredOrders.map((order) => (
//                 <div
//                   key={order._id}
//                   className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition p-6 border border-gray-100"
//                 >
//                   <div className="flex flex-wrap items-start justify-between gap-5">
//                     <div className="flex-1 min-w-0 space-y-3">
//                       <div className="flex flex-wrap items-center gap-3">
//                         <span className="text-lg font-mono font-bold text-gray-800">
//                           {order.orderId || order._id.slice(-8)}
//                         </span>
//                         <span
//                           className={`px-3 py-1.5 rounded-full text-sm font-medium ${getStatusColor(
//                             order.orderStatus
//                           )}`}
//                         >
//                           {order.orderStatus || 'Confirmed'}
//                         </span>
//                         {order.awbNumber && (
//                           <span className="text-sm font-mono bg-gray-100 px-3 py-1.5 rounded-md text-gray-700">
//                             AWB: {order.awbNumber}
//                           </span>
//                         )}
//                         {order.shipmentStatus && (
//                           <span
//                             className={`px-3 py-1.5 rounded-full text-sm font-medium ${getShipmentStatusColor(
//                               order.shipmentStatus
//                             )}`}
//                           >
//                             {order.shipmentStatus.replace(/_/g, ' ')}
//                           </span>
//                         )}
//                       </div>

//                       <div className="flex flex-wrap items-center gap-4 text-base text-gray-600">
//                         <span className="flex items-center gap-1.5">
//                           <FiUser className="w-5 h-5" /> {order.fullName || 'Guest'}
//                         </span>
//                         <span>{order.email || ''}</span>
//                         <span>{order.phone || ''}</span>
//                         <span className="flex items-center gap-1.5">
//                           <FiCalendar className="w-5 h-5" /> {formatDate(order.createdAt)}
//                         </span>
//                       </div>

//                       <div className="flex flex-wrap items-center gap-4 text-base">
//                         <span className="text-xl font-bold text-orange-600">
//                           ₹{formatAmount(order.totalAmount)}
//                         </span>
//                         <span className="text-sm text-gray-500">
//                           {order.items?.length || 0} items
//                         </span>
//                         <span className="text-sm text-gray-500">
//                           {order.paymentMethod === 'cod' ? 'COD' : 'Online'}
//                         </span>
//                         <span
//                           className={`px-3 py-1.5 rounded-full text-sm font-medium ${getPaymentColor(
//                             order.paymentStatus
//                           )}`}
//                         >
//                           {order.paymentStatus || 'Pending'}
//                         </span>
//                       </div>
//                     </div>

//                     <div className="flex flex-wrap items-center gap-2">
//                       {order.orderStatus === 'confirmed' && (
//                         <div className="flex gap-2">
//                           <button
//                             onClick={() => handleAccept(order._id)}
//                             className="px-5 py-2.5 bg-green-600 text-white rounded-xl text-base font-semibold hover:bg-green-700 transition flex items-center gap-2 shadow-md"
//                           >
//                             <FiCheck className="w-5 h-5" /> Accept
//                           </button>
//                           <button
//                             onClick={() => handleReject(order._id)}
//                             className="px-5 py-2.5 bg-red-600 text-white rounded-xl text-base font-semibold hover:bg-red-700 transition flex items-center gap-2 shadow-md"
//                           >
//                             <FiX className="w-5 h-5" /> Reject
//                           </button>
//                         </div>
//                       )}
//                       {order.awbNumber && (
//                         <>
//                           <button
//                             onClick={() => handleDownloadLabel(order.awbNumber!, order)}
//                             className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition shadow-md"
//                             title="Download Label"
//                           >
//                             <FiDownload className="w-6 h-6" />
//                           </button>
//                           {order.shipmentStatus !== 'delivered' &&
//                             order.shipmentStatus !== 'cancelled' && (
//                               <button
//                                 onClick={() => handleCancelShipment(order.awbNumber!)}
//                                 className="p-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition shadow-md"
//                                 title="Cancel Shipment"
//                               >
//                                 <FiXCircle className="w-6 h-6" />
//                               </button>
//                             )}
//                         </>
//                       )}
//                       <button
//                         onClick={() => setSelectedOrder(order)}
//                         className="p-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition shadow-md"
//                         title="View Details"
//                       >
//                         <FiEye className="w-6 h-6" />
//                       </button>
//                     </div>
//                   </div>
//                 </div>
//               ))
//             )}
//           </div>
//         </div>
//       </div>

//       {selectedOrder && (
//         <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
//             <div className="sticky top-0 bg-white border-b p-6 flex justify-between items-center">
//               <div>
//                 <h2 className="text-2xl font-bold text-gray-800">
//                   Order #{selectedOrder.orderId || selectedOrder._id.slice(-8)}
//                 </h2>
//                 <p className="text-base text-gray-500">{formatDate(selectedOrder.createdAt)}</p>
//               </div>
//               <button
//                 onClick={() => setSelectedOrder(null)}
//                 className="p-3 hover:bg-gray-100 rounded-full transition"
//               >
//                 <FiXCircle className="w-7 h-7 text-gray-500" />
//               </button>
//             </div>
//             <div className="p-8 space-y-6">
//               <div className="flex flex-wrap items-center gap-6 bg-gray-50 rounded-2xl p-6">
//                 <div>
//                   <span className="text-sm text-gray-500">Order Status</span>
//                   <p
//                     className={`text-lg font-semibold ${getStatusColor(
//                       selectedOrder.orderStatus
//                     )} inline-block px-4 py-1.5 rounded-full`}
//                   >
//                     {selectedOrder.orderStatus || 'Confirmed'}
//                   </p>
//                 </div>
//                 {selectedOrder.awbNumber && (
//                   <>
//                     <div>
//                       <span className="text-sm text-gray-500">AWB</span>
//                       <p className="text-lg font-mono font-bold text-gray-800">
//                         {selectedOrder.awbNumber}
//                       </p>
//                     </div>
//                     <div>
//                       <span className="text-sm text-gray-500">Shipment</span>
//                       <p
//                         className={`text-lg font-medium ${getShipmentStatusColor(
//                           selectedOrder.shipmentStatus || ''
//                         )} inline-block px-4 py-1.5 rounded-full`}
//                       >
//                         {selectedOrder.shipmentStatus?.replace(/_/g, ' ') || 'Pending'}
//                       </p>
//                     </div>
//                     {selectedOrder.trackingUrl && (
//                       <a
//                         href={selectedOrder.trackingUrl}
//                         target="_blank"
//                         rel="noopener noreferrer"
//                         className="text-blue-600 hover:underline text-lg"
//                       >
//                         Track ↗
//                       </a>
//                     )}
//                   </>
//                 )}
//                 <div className="ml-auto">
//                   <span className="text-sm text-gray-500">Total</span>
//                   <p className="text-3xl font-bold text-orange-600">
//                     ₹{formatAmount(selectedOrder.totalAmount)}
//                   </p>
//                 </div>
//               </div>

//               {selectedOrder.awbNumber && (
//                 <div className="flex flex-wrap gap-4">
//                   <button
//                     onClick={() => handleDownloadLabel(selectedOrder.awbNumber!, selectedOrder)}
//                     className="bg-amber-600 text-white px-6 py-3 rounded-2xl text-lg font-semibold hover:bg-amber-700 transition flex items-center gap-3 shadow-md"
//                   >
//                     <FiDownload className="w-6 h-6" /> Download Label
//                   </button>
//                 </div>
//               )}

//               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                 <div className="bg-gray-50 rounded-2xl p-6">
//                   <h4 className="text-lg font-semibold text-gray-700 flex items-center gap-3 mb-4">
//                     <FiUser className="w-6 h-6" /> Customer
//                   </h4>
//                   <p className="text-lg font-medium">{selectedOrder.fullName || 'Guest'}</p>
//                   <p className="text-base text-gray-600">{selectedOrder.email}</p>
//                   <p className="text-base text-gray-600">{selectedOrder.phone}</p>
//                 </div>
//                 <div className="bg-gray-50 rounded-2xl p-6">
//                   <h4 className="text-lg font-semibold text-gray-700 flex items-center gap-3 mb-4">
//                     <FiMapPin className="w-6 h-6" /> Shipping
//                   </h4>
//                   <p className="text-base">{selectedOrder.address}</p>
//                   <p className="text-base">
//                     {selectedOrder.city}, {selectedOrder.state} - {selectedOrder.pincode}
//                   </p>
//                 </div>
//               </div>

//               <div>
//                 <h4 className="text-lg font-semibold text-gray-700 flex items-center gap-3 mb-4">
//                   <FiPackage className="w-6 h-6" /> Items ({selectedOrder.items?.length || 0})
//                 </h4>
//                 <div className="space-y-3">
//                   {selectedOrder.items?.map((item, idx) => (
//                     <div key={idx} className="flex items-center gap-4 bg-gray-50 p-4 rounded-2xl">
//                       <img
//                         src={item.image || 'https://via.placeholder.com/64'}
//                         alt={item.name}
//                         className="w-16 h-16 object-cover rounded-xl border border-gray-200"
//                       />
//                       <div className="flex-1">
//                         <p className="text-base font-medium">{item.name}</p>
//                         <p className="text-sm text-gray-500">
//                           Qty: {item.quantity} × ₹{item.price}
//                         </p>
//                       </div>
//                       <span className="text-lg font-semibold text-orange-600">
//                         ₹{(item.price * item.quantity).toLocaleString()}
//                       </span>
//                     </div>
//                   ))}
//                 </div>
//               </div>

//               <div className="bg-gray-50 rounded-2xl p-6">
//                 <h4 className="text-lg font-semibold text-gray-700 flex items-center gap-3 mb-4">
//                   <FiCreditCard className="w-6 h-6" /> Payment Summary
//                 </h4>
//                 <div className="grid grid-cols-2 gap-3 text-base">
//                   <span>Subtotal: ₹{formatAmount(selectedOrder.subtotal)}</span>
//                   <span>Delivery: ₹{formatAmount(selectedOrder.deliveryFee)}</span>
//                   <span>GST: ₹{formatAmount(selectedOrder.gst)}</span>
//                   {selectedOrder.couponDiscount && selectedOrder.couponDiscount > 0 && (
//                     <span className="text-green-600">
//                       Coupon: -₹{formatAmount(selectedOrder.couponDiscount)}
//                     </span>
//                   )}
//                   <span className="col-span-2 text-xl font-bold text-orange-600">
//                     Total: ₹{formatAmount(selectedOrder.totalAmount)}
//                   </span>
//                 </div>
//               </div>
//             </div>
//             <div className="sticky bottom-0 bg-white border-t p-6 flex justify-end gap-4">
//               <button
//                 onClick={() => setSelectedOrder(null)}
//                 className="px-6 py-3 bg-gray-200 rounded-2xl text-lg font-medium hover:bg-gray-300 transition"
//               >
//                 Close
//               </button>
//               <button
//                 onClick={() => window.print()}
//                 className="px-6 py-3 bg-orange-500 text-white rounded-2xl text-lg font-medium hover:bg-orange-600 transition shadow-md"
//               >
//                 Print Order
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default OrdersList;











import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/admin/Sidebar';
import Header from '../../components/admin/Header';
import { adminApi } from '../../api/adminApi';
import { deliveryApi } from '../../api/deliveryApi';

import {
  FiEye,
  FiPackage,
  FiUser,
  FiMapPin,
  FiCreditCard,
  FiCalendar,
  FiDownload,
  FiXCircle,
  FiCheck,
  FiX,
} from 'react-icons/fi';

import toast from 'react-hot-toast';

// ============================================================
// TYPES
// ============================================================

interface OrderItem {
  productId?: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

interface Order {
  _id: string;
  orderId?: string;

  fullName?: string;
  email?: string;
  phone?: string;

  address?: string;
  city?: string;
  state?: string;
  pincode?: string;

  totalAmount: number;
  subtotal?: number;
  gst?: number;
  deliveryFee?: number;

  couponCode?: string | null;
  couponDiscount?: number;

  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;

  items: OrderItem[];

  createdAt: string;

  user?: {
    name?: string;
    email?: string;
  };

  awbNumber?: string | null;
  shipmentStatus?: string;
  trackingUrl?: string | null;
  shipmentId?: string | null;
}

// ============================================================
// COMPONENT
// ============================================================

const OrdersList: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [selectedOrder, setSelectedOrder] =
    useState<Order | null>(null);

  const [filter, setFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // ============================================================
  // FETCH ORDERS ON PAGE LOAD
  // ============================================================

  useEffect(() => {
    fetchOrders();
  }, []);

  // ============================================================
  // AUTO REFRESH ACTIVE SHIPMENTS
  // ============================================================

  useEffect(() => {
    const interval = setInterval(() => {
      const hasActive = orders.some(
        (o) =>
          o.orderStatus?.toLowerCase() === 'accepted' &&
          o.shipmentStatus?.toLowerCase() !== 'delivered'
      );

      if (hasActive) {
        fetchOrders();
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [orders]);

  // ============================================================
  // FETCH ORDERS
  // ============================================================

  const fetchOrders = async (): Promise<void> => {
    try {
      setLoading(true);

      const data = await adminApi.getOrders();

      let ordersArray: Order[] = [];

      if (Array.isArray(data)) {
        ordersArray = data;
      } else if (data && typeof data === 'object') {
        const dataObj = data as Record<string, any>;

        const possibleKeys = [
          'data',
          'orders',
          'results',
          'items',
        ];

        for (const key of possibleKeys) {
          if (Array.isArray(dataObj[key])) {
            ordersArray = dataObj[key];
            break;
          }
        }

        // Fallback
        if (ordersArray.length === 0) {
          for (const key in dataObj) {
            if (Array.isArray(dataObj[key])) {
              ordersArray = dataObj[key];
              break;
            }
          }
        }
      }

      console.log(
        `✅ ${ordersArray.length} orders loaded`
      );

      setOrders(ordersArray);
    } catch (error) {
      console.error(
        'Fetch orders error:',
        error
      );

      toast.error(
        'Failed to fetch orders'
      );
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // DOWNLOAD DELHIVERY LABEL
  // IMPORTANT:
  // Only AWB is passed.
  // ============================================================

  const handleDownloadLabel = async (
    awb: string
  ): Promise<void> => {
    if (!awb) {
      toast.error(
        'No AWB number available'
      );
      return;
    }

    try {
      console.log(
        '================================='
      );
      console.log(
        '🏷️ DOWNLOAD LABEL'
      );
      console.log(
        'AWB:',
        awb
      );
      console.log(
        '================================='
      );

      const response =
        await deliveryApi.generateLabel(
          awb
        );

      const blob = response.data;

      // ========================================================
      // EMPTY RESPONSE
      // ========================================================

      if (
        !blob ||
        blob.size === 0
      ) {
        throw new Error(
          'Label PDF is empty'
        );
      }

      // ========================================================
      // BACKEND JSON ERROR
      // ========================================================

      if (
        blob.type &&
        blob.type.includes(
          'application/json'
        )
      ) {
        const text =
          await blob.text();

        let json: any;

        try {
          json = JSON.parse(text);
        } catch {
          throw new Error(
            'Label generation failed'
          );
        }

        throw new Error(
          json?.message ||
            json?.error ||
            'Label generation failed'
        );
      }

      // ========================================================
      // DOWNLOAD PDF
      // ========================================================

      const url =
        window.URL.createObjectURL(
          blob
        );

      const link =
        document.createElement(
          'a'
        );

      link.href = url;

      link.download =
        `label_${awb}.pdf`;

      document.body.appendChild(
        link
      );

      link.click();

      document.body.removeChild(
        link
      );

      window.URL.revokeObjectURL(
        url
      );

      toast.success(
        'Label downloaded successfully'
      );
    } catch (error: any) {
      console.error(
        'Label download error:',
        error
      );

      let message =
        'Failed to download label';

      // ========================================================
      // HANDLE BLOB ERROR RESPONSE
      // ========================================================

      if (
        error?.response?.data instanceof Blob
      ) {
        try {
          const text =
            await error.response.data.text();

          const json =
            JSON.parse(text);

          message =
            json?.message ||
            json?.error ||
            message;
        } catch {
          // Ignore parsing error
        }
      } else {
        message =
          error?.response?.data?.message ||
          error?.response?.data?.error ||
          error?.message ||
          message;
      }

      toast.error(message);
    }
  };

  // ============================================================
  // CANCEL SHIPMENT
  // ============================================================

  const handleCancelShipment = async (
    awb: string
  ): Promise<void> => {
    if (!awb) {
      toast.error(
        'No AWB to cancel'
      );
      return;
    }

    const confirmed =
      window.confirm(
        'Are you sure you want to cancel this shipment?'
      );

    if (!confirmed) {
      return;
    }

    try {
      await deliveryApi.cancelShipment(
        awb
      );

      toast.success(
        'Shipment cancelled'
      );

      await fetchOrders();
    } catch (error: any) {
      console.error(
        'Cancel shipment error:',
        error
      );

      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          'Failed to cancel shipment'
      );
    }
  };

  // ============================================================
  // ACCEPT ORDER
  // ============================================================

  const handleAccept = async (
    id: string
  ): Promise<void> => {
    const confirmed =
      window.confirm(
        'Accept this order? AWB will be generated and tracking started.'
      );

    if (!confirmed) {
      return;
    }

    try {
      await adminApi.acceptOrder(
        id
      );

      toast.success(
        'Order accepted! AWB generated, tracking started.'
      );

      await fetchOrders();
    } catch (error) {
      console.error(
        'Accept order error:',
        error
      );

      toast.error(
        'Failed to accept order'
      );
    }
  };

  // ============================================================
  // REJECT ORDER
  // ============================================================

  const handleReject = async (
    id: string
  ): Promise<void> => {
    const confirmed =
      window.confirm(
        'Reject this order?'
      );

    if (!confirmed) {
      return;
    }

    try {
      await adminApi.rejectOrder(
        id
      );

      toast.success(
        'Order rejected'
      );

      await fetchOrders();
    } catch (error) {
      console.error(
        'Reject order error:',
        error
      );

      toast.error(
        'Failed to reject order'
      );
    }
  };

  // ============================================================
  // ORDER STATUS COLOR
  // ============================================================

  const getStatusColor = (
    status: string
  ): string => {
    const s =
      status?.toLowerCase() || '';

    if (s === 'delivered') {
      return 'bg-green-100 text-green-700';
    }

    if (s === 'shipped') {
      return 'bg-blue-100 text-blue-700';
    }

    if (s === 'processing') {
      return 'bg-yellow-100 text-yellow-700';
    }

    if (s === 'cancelled') {
      return 'bg-red-100 text-red-700';
    }

    if (s === 'confirmed') {
      return 'bg-purple-100 text-purple-700';
    }

    if (s === 'accepted') {
      return 'bg-green-100 text-green-700';
    }

    return 'bg-gray-100 text-gray-700';
  };

  // ============================================================
  // SHIPMENT STATUS COLOR
  // ============================================================

  const getShipmentStatusColor = (
    status: string
  ): string => {
    const s =
      status?.toLowerCase() || '';

    if (s === 'delivered') {
      return 'bg-green-100 text-green-700';
    }

    if (
      s === 'out_for_delivery'
    ) {
      return 'bg-orange-100 text-orange-700';
    }

    if (
      s === 'in_transit'
    ) {
      return 'bg-blue-100 text-blue-700';
    }

    if (s === 'picked') {
      return 'bg-purple-100 text-purple-700';
    }

    if (s === 'packed') {
      return 'bg-indigo-100 text-indigo-700';
    }

    if (s === 'cancelled') {
      return 'bg-red-100 text-red-700';
    }

    return 'bg-gray-100 text-gray-700';
  };

  // ============================================================
  // PAYMENT STATUS COLOR
  // ============================================================

  const getPaymentColor = (
    status: string
  ): string => {
    const s =
      status?.toLowerCase() || '';

    if (s === 'paid') {
      return 'bg-green-100 text-green-700';
    }

    if (s === 'pending') {
      return 'bg-yellow-100 text-yellow-700';
    }

    if (s === 'failed') {
      return 'bg-red-100 text-red-700';
    }

    return 'bg-gray-100 text-gray-700';
  };

  // ============================================================
  // DATE FORMAT
  // ============================================================

  const formatDate = (
    d: string
  ): string => {
    try {
      return new Date(
        d
      ).toLocaleDateString(
        'en-IN',
        {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }
      );
    } catch {
      return 'Invalid date';
    }
  };

  // ============================================================
  // AMOUNT FORMAT
  // ============================================================

  const formatAmount = (
    amount:
      | number
      | undefined
      | null
  ): string => {
    return Math.round(
      amount || 0
    ).toLocaleString(
      'en-IN'
    );
  };

  // ============================================================
  // FILTER ORDERS
  // ============================================================

  const filteredOrders =
    orders.filter(
      (order) => {
        const orderStatus =
          (
            order.orderStatus ||
            ''
          ).toLowerCase();

        if (
          filter !== 'all' &&
          orderStatus !== filter
        ) {
          return false;
        }

        if (searchTerm) {
          const s =
            searchTerm.toLowerCase();

          return (
            (
              order.orderId ||
              ''
            )
              .toLowerCase()
              .includes(s) ||
            (
              order.fullName ||
              ''
            )
              .toLowerCase()
              .includes(s) ||
            (
              order.email ||
              ''
            )
              .toLowerCase()
              .includes(s) ||
            (
              order.awbNumber ||
              ''
            )
              .toLowerCase()
              .includes(s)
          );
        }

        return true;
      }
    );

  // ============================================================
  // STATISTICS
  // ============================================================

  const totalOrders =
    orders.length;

  const pendingPayment =
    orders.filter(
      (o) =>
        (
          o.paymentStatus ||
          ''
        ).toLowerCase() ===
        'pending'
    ).length;

  const paidOrders =
    orders.filter(
      (o) =>
        (
          o.paymentStatus ||
          ''
        ).toLowerCase() ===
        'paid'
    ).length;

  const deliveredOrders =
    orders.filter(
      (o) =>
        (
          o.orderStatus ||
          ''
        ).toLowerCase() ===
        'delivered'
    ).length;

  // ============================================================
  // JSX
  // ============================================================

  return (
    <div className="flex bg-gray-50 min-h-screen">

      {/* ======================================================
          SIDEBAR
      ====================================================== */}

      <Sidebar />

      <div className="flex-1 ml-64">

        {/* ====================================================
            HEADER
        ==================================================== */}

        <Header />

        <div className="p-6">

          {/* ==================================================
              PAGE HEADER
          ================================================== */}

          <div className="mb-8 flex flex-wrap items-center justify-between">

            <div>
              <h1 className="text-3xl font-bold text-gray-800">
                📦 Orders
              </h1>

              <p className="text-base text-gray-500 mt-1">
                Manage all customer orders
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-base font-medium text-gray-600">
                Total: {totalOrders}
              </span>
            </div>

          </div>

          {/* ==================================================
              STATISTICS
          ================================================== */}

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">

            {/* Total Orders */}

            <div className="bg-white rounded-2xl shadow-md p-6 border-l-4 border-orange-500">
              <p className="text-sm text-gray-400 uppercase tracking-wide">
                Total Orders
              </p>

              <p className="text-3xl font-bold text-gray-800">
                {totalOrders}
              </p>
            </div>

            {/* Pending */}

            <div className="bg-white rounded-2xl shadow-md p-6 border-l-4 border-yellow-500">
              <p className="text-sm text-gray-400 uppercase tracking-wide">
                Pending Payment
              </p>

              <p className="text-3xl font-bold text-yellow-600">
                {pendingPayment}
              </p>
            </div>

            {/* Paid */}

            <div className="bg-white rounded-2xl shadow-md p-6 border-l-4 border-green-500">
              <p className="text-sm text-gray-400 uppercase tracking-wide">
                Paid Orders
              </p>

              <p className="text-3xl font-bold text-green-600">
                {paidOrders}
              </p>
            </div>

            {/* Delivered */}

            <div className="bg-white rounded-2xl shadow-md p-6 border-l-4 border-blue-500">
              <p className="text-sm text-gray-400 uppercase tracking-wide">
                Delivered
              </p>

              <p className="text-3xl font-bold text-blue-600">
                {deliveredOrders}
              </p>
            </div>

          </div>

          {/* ==================================================
              FILTER + SEARCH
          ================================================== */}

          <div className="bg-white rounded-2xl shadow-md p-5 mb-8 flex flex-wrap gap-4 items-center justify-between">

            <div className="flex flex-wrap gap-2">

              {[
                'all',
                'confirmed',
                'accepted',
                'processing',
                'shipped',
                'delivered',
              ].map(
                (st) => (
                  <button
                    key={st}
                    onClick={() =>
                      setFilter(st)
                    }
                    className={`px-5 py-2.5 rounded-full text-base font-medium transition ${
                      filter === st
                        ? 'bg-orange-500 text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {st ===
                    'all'
                      ? 'All'
                      : st
                          .charAt(
                            0
                          )
                          .toUpperCase() +
                        st.slice(
                          1
                        )}
                  </button>
                )
              )}

            </div>

            {/* Search */}

            <div className="relative w-80">

              <input
                type="text"
                placeholder="Search by order ID, AWB, name..."
                value={
                  searchTerm
                }
                onChange={(
                  e
                ) =>
                  setSearchTerm(
                    e.target
                      .value
                  )
                }
                className="w-full pl-12 pr-4 py-2.5 border border-gray-300 rounded-full text-base focus:outline-none focus:ring-2 focus:ring-orange-500"
              />

              <svg
                className="absolute left-4 top-3 w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>

            </div>

          </div>

          {/* ==================================================
              ORDERS
          ================================================== */}

          <div className="space-y-6">

            {loading ? (

              <div className="text-center py-16 text-gray-500 text-lg">
                Loading orders...
              </div>

            ) : filteredOrders.length ===
              0 ? (

              <div className="text-center py-16 text-gray-500 text-lg">
                No orders found
              </div>

            ) : (

              filteredOrders.map(
                (order) => (

                  <div
                    key={
                      order._id
                    }
                    className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition p-6 border border-gray-100"
                  >

                    <div className="flex flex-wrap items-start justify-between gap-5">

                      {/* =================================================
                          ORDER INFO
                      ================================================= */}

                      <div className="flex-1 min-w-0 space-y-3">

                        {/* Order ID */}

                        <div className="flex flex-wrap items-center gap-3">

                          <span className="text-lg font-mono font-bold text-gray-800">
                            {order.orderId ||
                              order._id.slice(
                                -8
                              )}
                          </span>

                          {/* Order Status */}

                          <span
                            className={`px-3 py-1.5 rounded-full text-sm font-medium ${getStatusColor(
                              order.orderStatus
                            )}`}
                          >
                            {order.orderStatus ||
                              'Confirmed'}
                          </span>

                          {/* AWB */}

                          {order.awbNumber && (
                            <span className="text-sm font-mono bg-gray-100 px-3 py-1.5 rounded-md text-gray-700">
                              AWB:{' '}
                              {
                                order.awbNumber
                              }
                            </span>
                          )}

                          {/* Shipment Status */}

                          {order.shipmentStatus && (
                            <span
                              className={`px-3 py-1.5 rounded-full text-sm font-medium ${getShipmentStatusColor(
                                order.shipmentStatus
                              )}`}
                            >
                              {order.shipmentStatus.replace(
                                /_/g,
                                ' '
                              )}
                            </span>
                          )}

                        </div>

                        {/* Customer */}

                        <div className="flex flex-wrap items-center gap-4 text-base text-gray-600">

                          <span className="flex items-center gap-1.5">
                            <FiUser className="w-5 h-5" />

                            {order.fullName ||
                              'Guest'}
                          </span>

                          <span>
                            {order.email ||
                              ''}
                          </span>

                          <span>
                            {order.phone ||
                              ''}
                          </span>

                          <span className="flex items-center gap-1.5">

                            <FiCalendar className="w-5 h-5" />

                            {formatDate(
                              order.createdAt
                            )}

                          </span>

                        </div>

                        {/* Amount */}

                        <div className="flex flex-wrap items-center gap-4 text-base">

                          <span className="text-xl font-bold text-orange-600">
                            ₹
                            {formatAmount(
                              order.totalAmount
                            )}
                          </span>

                          <span className="text-sm text-gray-500">
                            {order.items
                              ?.length ||
                              0}{' '}
                            items
                          </span>

                          <span className="text-sm text-gray-500">
                            {(
                              order.paymentMethod ||
                              ''
                            ).toLowerCase() ===
                            'cod'
                              ? 'COD'
                              : 'Online'}
                          </span>

                          <span
                            className={`px-3 py-1.5 rounded-full text-sm font-medium ${getPaymentColor(
                              order.paymentStatus
                            )}`}
                          >
                            {order.paymentStatus ||
                              'Pending'}
                          </span>

                        </div>

                      </div>

                      {/* =================================================
                          ACTION BUTTONS
                      ================================================= */}

                      <div className="flex flex-wrap items-center gap-2">

                        {/* ACCEPT / REJECT */}

                        {(
                          order.orderStatus ||
                          ''
                        ).toLowerCase() ===
                          'confirmed' && (

                          <div className="flex gap-2">

                            <button
                              onClick={() =>
                                handleAccept(
                                  order._id
                                )
                              }
                              className="px-5 py-2.5 bg-green-600 text-white rounded-xl text-base font-semibold hover:bg-green-700 transition flex items-center gap-2 shadow-md"
                            >
                              <FiCheck className="w-5 h-5" />

                              Accept
                            </button>

                            <button
                              onClick={() =>
                                handleReject(
                                  order._id
                                )
                              }
                              className="px-5 py-2.5 bg-red-600 text-white rounded-xl text-base font-semibold hover:bg-red-700 transition flex items-center gap-2 shadow-md"
                            >
                              <FiX className="w-5 h-5" />

                              Reject
                            </button>

                          </div>
                        )}

                        {/* AWB ACTIONS */}

                        {order.awbNumber && (

                          <>

                            {/* Download Label */}

                            <button
                              onClick={() =>
                                handleDownloadLabel(
                                  order.awbNumber!
                                )
                              }
                              className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition shadow-md"
                              title="Download Label"
                            >
                              <FiDownload className="w-6 h-6" />
                            </button>

                            {/* Cancel */}

                            {(
                              order.shipmentStatus ||
                              ''
                            ).toLowerCase() !==
                              'delivered' &&
                              (
                                order.shipmentStatus ||
                                ''
                              ).toLowerCase() !==
                                'cancelled' && (

                                <button
                                  onClick={() =>
                                    handleCancelShipment(
                                      order.awbNumber!
                                    )
                                  }
                                  className="p-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition shadow-md"
                                  title="Cancel Shipment"
                                >
                                  <FiXCircle className="w-6 h-6" />
                                </button>

                              )}

                          </>

                        )}

                        {/* View */}

                        <button
                          onClick={() =>
                            setSelectedOrder(
                              order
                            )
                          }
                          className="p-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition shadow-md"
                          title="View Details"
                        >
                          <FiEye className="w-6 h-6" />
                        </button>

                      </div>

                    </div>

                  </div>

                )
              )

            )}

          </div>

        </div>

      </div>

      {/* ========================================================
          ORDER DETAILS MODAL
      ======================================================== */}

      {selectedOrder && (

        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">

          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">

            {/* ==================================================
                MODAL HEADER
            ================================================== */}

            <div className="sticky top-0 bg-white border-b p-6 flex justify-between items-center z-10">

              <div>

                <h2 className="text-2xl font-bold text-gray-800">
                  Order #
                  {selectedOrder.orderId ||
                    selectedOrder._id.slice(
                      -8
                    )}
                </h2>

                <p className="text-base text-gray-500">
                  {formatDate(
                    selectedOrder.createdAt
                  )}
                </p>

              </div>

              <button
                onClick={() =>
                  setSelectedOrder(
                    null
                  )
                }
                className="p-3 hover:bg-gray-100 rounded-full transition"
              >
                <FiXCircle className="w-7 h-7 text-gray-500" />
              </button>

            </div>

            {/* ==================================================
                MODAL BODY
            ================================================== */}

            <div className="p-8 space-y-6">

              {/* Status */}

              <div className="flex flex-wrap items-center gap-6 bg-gray-50 rounded-2xl p-6">

                <div>

                  <span className="text-sm text-gray-500">
                    Order Status
                  </span>

                  <p
                    className={`text-lg font-semibold ${getStatusColor(
                      selectedOrder.orderStatus
                    )} inline-block px-4 py-1.5 rounded-full`}
                  >
                    {selectedOrder.orderStatus ||
                      'Confirmed'}
                  </p>

                </div>

                {/* AWB */}

                {selectedOrder.awbNumber && (

                  <>

                    <div>

                      <span className="text-sm text-gray-500">
                        AWB
                      </span>

                      <p className="text-lg font-mono font-bold text-gray-800">
                        {
                          selectedOrder.awbNumber
                        }
                      </p>

                    </div>

                    {/* Shipment */}

                    <div>

                      <span className="text-sm text-gray-500">
                        Shipment
                      </span>

                      <p
                        className={`text-lg font-medium ${getShipmentStatusColor(
                          selectedOrder.shipmentStatus ||
                            ''
                        )} inline-block px-4 py-1.5 rounded-full`}
                      >
                        {selectedOrder.shipmentStatus?.replace(
                          /_/g,
                          ' '
                        ) ||
                          'Pending'}
                      </p>

                    </div>

                    {/* Tracking */}

                    {selectedOrder.trackingUrl && (

                      <a
                        href={
                          selectedOrder.trackingUrl
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline text-lg"
                      >
                        Track ↗
                      </a>

                    )}

                  </>

                )}

                {/* Total */}

                <div className="ml-auto">

                  <span className="text-sm text-gray-500">
                    Total
                  </span>

                  <p className="text-3xl font-bold text-orange-600">
                    ₹
                    {formatAmount(
                      selectedOrder.totalAmount
                    )}
                  </p>

                </div>

              </div>

              {/* ==================================================
                  DOWNLOAD LABEL
              ================================================== */}

              {selectedOrder.awbNumber && (

                <div className="flex flex-wrap gap-4">

                  <button
                    onClick={() =>
                      handleDownloadLabel(
                        selectedOrder.awbNumber!
                      )
                    }
                    className="bg-amber-600 text-white px-6 py-3 rounded-2xl text-lg font-semibold hover:bg-amber-700 transition flex items-center gap-3 shadow-md"
                  >
                    <FiDownload className="w-6 h-6" />

                    Download Label
                  </button>

                  {(
                    selectedOrder.shipmentStatus ||
                    ''
                  ).toLowerCase() !==
                    'delivered' &&
                    (
                      selectedOrder.shipmentStatus ||
                      ''
                    ).toLowerCase() !==
                      'cancelled' && (

                      <button
                        onClick={() =>
                          handleCancelShipment(
                            selectedOrder.awbNumber!
                          )
                        }
                        className="bg-red-600 text-white px-6 py-3 rounded-2xl text-lg font-semibold hover:bg-red-700 transition flex items-center gap-3 shadow-md"
                      >
                        <FiXCircle className="w-6 h-6" />

                        Cancel Shipment
                      </button>

                    )}

                </div>

              )}

              {/* ==================================================
                  CUSTOMER + SHIPPING
              ================================================== */}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Customer */}

                <div className="bg-gray-50 rounded-2xl p-6">

                  <h4 className="text-lg font-semibold text-gray-700 flex items-center gap-3 mb-4">

                    <FiUser className="w-6 h-6" />

                    Customer

                  </h4>

                  <p className="text-lg font-medium">
                    {selectedOrder.fullName ||
                      'Guest'}
                  </p>

                  <p className="text-base text-gray-600">
                    {
                      selectedOrder.email
                    }
                  </p>

                  <p className="text-base text-gray-600">
                    {
                      selectedOrder.phone
                    }
                  </p>

                </div>

                {/* Shipping */}

                <div className="bg-gray-50 rounded-2xl p-6">

                  <h4 className="text-lg font-semibold text-gray-700 flex items-center gap-3 mb-4">

                    <FiMapPin className="w-6 h-6" />

                    Shipping

                  </h4>

                  <p className="text-base">
                    {
                      selectedOrder.address
                    }
                  </p>

                  <p className="text-base">
                    {
                      selectedOrder.city
                    }
                    ,{' '}
                    {
                      selectedOrder.state
                    }{' '}
                    -{' '}
                    {
                      selectedOrder.pincode
                    }
                  </p>

                </div>

              </div>

              {/* ==================================================
                  ITEMS
              ================================================== */}

              <div>

                <h4 className="text-lg font-semibold text-gray-700 flex items-center gap-3 mb-4">

                  <FiPackage className="w-6 h-6" />

                  Items (
                  {
                    selectedOrder.items
                      ?.length || 0
                  }
                  )

                </h4>

                <div className="space-y-3">

                  {selectedOrder.items?.map(
                    (
                      item,
                      idx
                    ) => (

                      <div
                        key={idx}
                        className="flex items-center gap-4 bg-gray-50 p-4 rounded-2xl"
                      >

                        <img
                          src={
                            item.image ||
                            'https://via.placeholder.com/64'
                          }
                          alt={
                            item.name
                          }
                          className="w-16 h-16 object-cover rounded-xl border border-gray-200"
                        />

                        <div className="flex-1">

                          <p className="text-base font-medium">
                            {
                              item.name
                            }
                          </p>

                          <p className="text-sm text-gray-500">
                            Qty:{' '}
                            {
                              item.quantity
                            }{' '}
                            × ₹
                            {
                              item.price
                            }
                          </p>

                        </div>

                        <span className="text-lg font-semibold text-orange-600">
                          ₹
                          {(
                            item.price *
                            item.quantity
                          ).toLocaleString(
                            'en-IN'
                          )}
                        </span>

                      </div>

                    )
                  )}

                </div>

              </div>

              {/* ==================================================
                  PAYMENT SUMMARY
              ================================================== */}

              <div className="bg-gray-50 rounded-2xl p-6">

                <h4 className="text-lg font-semibold text-gray-700 flex items-center gap-3 mb-4">

                  <FiCreditCard className="w-6 h-6" />

                  Payment Summary

                </h4>

                <div className="grid grid-cols-2 gap-3 text-base">

                  <span>
                    Subtotal: ₹
                    {formatAmount(
                      selectedOrder.subtotal
                    )}
                  </span>

                  <span>
                    Delivery: ₹
                    {formatAmount(
                      selectedOrder.deliveryFee
                    )}
                  </span>

                  <span>
                    GST: ₹
                    {formatAmount(
                      selectedOrder.gst
                    )}
                  </span>

                  {selectedOrder.couponDiscount &&
                    selectedOrder.couponDiscount >
                      0 && (

                      <span className="text-green-600">
                        Coupon: -₹
                        {formatAmount(
                          selectedOrder.couponDiscount
                        )}
                      </span>

                    )}

                  <span className="col-span-2 text-xl font-bold text-orange-600">
                    Total: ₹
                    {formatAmount(
                      selectedOrder.totalAmount
                    )}
                  </span>

                </div>

              </div>

            </div>

            {/* ==================================================
                MODAL FOOTER
            ================================================== */}

            <div className="sticky bottom-0 bg-white border-t p-6 flex justify-end gap-4">

              <button
                onClick={() =>
                  setSelectedOrder(
                    null
                  )
                }
                className="px-6 py-3 bg-gray-200 rounded-2xl text-lg font-medium hover:bg-gray-300 transition"
              >
                Close
              </button>

              <button
                onClick={() =>
                  window.print()
                }
                className="px-6 py-3 bg-orange-500 text-white rounded-2xl text-lg font-medium hover:bg-orange-600 transition shadow-md"
              >
                Print Order
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
};

export default OrdersList;








