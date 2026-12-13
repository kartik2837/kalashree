// // src/components/admin/Dashboard.tsx
// import React, { useState, useEffect } from 'react';
// import Sidebar from '../../components/admin/Sidebar';
// import { adminApi } from '../../api/adminApi';
// import type { DashboardStats } from '../../types';
// import { 
//   FiPackage, 
//   FiShoppingCart, 
//   FiUsers, 
//   FiDollarSign, 
//   FiTrendingUp, 
//   FiRefreshCw,
//   FiBarChart2,
//   FiPieChart,
//   FiPlusCircle,
//   FiEye,
//   FiUserPlus,
//   FiChevronRight,
//   FiAlertCircle
// } from 'react-icons/fi';
// import toast from 'react-hot-toast';
// import { Link } from 'react-router-dom';
// import {
//   LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
//   PieChart, Pie, Cell, BarChart, Bar
// } from 'recharts';

// const COLORS = ['#F97316', '#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

// // Dummy fallback data for charts
// const dummyRevenueData = [
//   { name: 'Mon', revenue: 4000 },
//   { name: 'Tue', revenue: 3000 },
//   { name: 'Wed', revenue: 5000 },
//   { name: 'Thu', revenue: 7000 },
//   { name: 'Fri', revenue: 6000 },
//   { name: 'Sat', revenue: 8000 },
//   { name: 'Sun', revenue: 4500 },
// ];

// const dummyOrderStatus = [
//   { name: 'Pending', value: 0 },
//   { name: 'Processing', value: 0 },
//   { name: 'Shipped', value: 0 },
//   { name: 'Delivered', value: 0 },
// ];

// const dummyTopProducts = [
//   { name: 'Luxury Bedsheet', sales: 120 },
//   { name: 'Premium Towel', sales: 95 },
//   { name: 'Bath Mat', sales: 70 },
//   { name: 'Duvet Cover', sales: 55 },
//   { name: 'Pillow Cover', sales: 40 },
// ];

// const Dashboard: React.FC = () => {
//   const [stats, setStats] = useState<DashboardStats | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [greeting, setGreeting] = useState('');
//   const [currentTime, setCurrentTime] = useState('');
//   const [orderStatusData, setOrderStatusData] = useState(dummyOrderStatus);
//   const [revenueData] = useState(dummyRevenueData);
//   const [topProducts] = useState(dummyTopProducts);

//   useEffect(() => {
//     fetchStats();
//     setGreeting(getGreeting());
//     const timer = setInterval(() => {
//       setCurrentTime(new Date().toLocaleTimeString('en-IN', {
//         hour: '2-digit',
//         minute: '2-digit',
//         second: '2-digit'
//       }));
//     }, 1000);
//     return () => clearInterval(timer);
//   }, []);

//   const getGreeting = () => {
//     const hour = new Date().getHours();
//     if (hour < 12) return 'Good Morning';
//     if (hour < 17) return 'Good Afternoon';
//     return 'Good Evening';
//   };

//   const fetchStats = async () => {
//     try {
//       setLoading(true);
//       setError(null);
//       const data = await adminApi.getStats();
//       console.log('📊 Dashboard stats from API:', data);

//       setStats({
//         totalProducts: data?.totalProducts ?? 0,
//         totalOrders: data?.totalOrders ?? 0,
//         totalUsers: data?.totalUsers ?? 0,
//         totalAdmins: data?.totalAdmins ?? 0,
//         totalRevenue: data?.totalRevenue ?? 0,
//         totalCategories: data?.totalCategories ?? 0,
//         activeProducts: data?.activeProducts ?? 0,
//         activeUsers: data?.activeUsers ?? 0,
//         averageOrderValue: data?.averageOrderValue ?? 0,
//         pendingOrders: data?.pendingOrders ?? 0,
//         processingOrders: data?.processingOrders ?? 0,
//         shippedOrders: data?.shippedOrders ?? 0,
//         deliveredOrders: data?.deliveredOrders ?? 0,
//         recentOrders: data?.recentOrders ?? [],
//         recentUsers: data?.recentUsers ?? []
//       });

//       if (data?.pendingOrders !== undefined) {
//         setOrderStatusData([
//           { name: 'Pending', value: data.pendingOrders || 0 },
//           { name: 'Processing', value: data.processingOrders || 0 },
//           { name: 'Shipped', value: data.shippedOrders || 0 },
//           { name: 'Delivered', value: data.deliveredOrders || 0 },
//         ]);
//       }

//     } catch (err: any) {
//       console.error('❌ Error fetching stats:', err);
//       setError(err?.message || 'Failed to load dashboard data');
//       toast.error('Failed to fetch dashboard stats');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const statCards = [
//     { 
//       title: 'Total Revenue', 
//       value: `₹${(stats?.totalRevenue || 0).toLocaleString()}`, 
//       icon: FiDollarSign, 
//       color: 'from-orange-500 to-orange-600',
//       bgColor: 'bg-orange-50',
//       textColor: 'text-orange-600',
//       change: '+22%',
//       description: 'Total earnings'
//     },
//     { 
//       title: 'Total Orders', 
//       value: stats?.totalOrders || 0, 
//       icon: FiShoppingCart, 
//       color: 'from-blue-500 to-blue-600',
//       bgColor: 'bg-blue-50',
//       textColor: 'text-blue-600',
//       change: '+8%',
//       description: 'Orders placed'
//     },
//     { 
//       title: 'Total Users', 
//       value: stats?.totalUsers || 0, 
//       icon: FiUsers, 
//       color: 'from-purple-500 to-purple-600',
//       bgColor: 'bg-purple-50',
//       textColor: 'text-purple-600',
//       change: '+15%',
//       description: 'Registered customers'
//     },
//     { 
//       title: 'Products', 
//       value: stats?.totalProducts || 0, 
//       icon: FiPackage, 
//       color: 'from-emerald-500 to-emerald-600',
//       bgColor: 'bg-emerald-50',
//       textColor: 'text-emerald-600',
//       change: '+12%',
//       description: 'Active products'
//     },
//   ];

//   const orderStatusDataWithColors = orderStatusData.map((item, index) => ({
//     ...item,
//     color: COLORS[index % COLORS.length]
//   }));

//   // 🟢 Safe chart render helper – avoid empty data errors
//   const renderChart = (data: any[], renderFn: () => React.ReactNode) => {
//     if (!data || data.length === 0) {
//       return (
//         <div className="flex items-center justify-center h-[250px] text-gray-400 text-sm">
//           No data available
//         </div>
//       );
//     }
//     return renderFn();
//   };

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-gray-100">
//         <Sidebar />
//         <div className="ml-64 p-6 flex justify-center items-center h-screen">
//           <div className="text-center">
//             <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-orange-500 mx-auto"></div>
//             <p className="mt-4 text-gray-600 font-medium">Loading dashboard...</p>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="min-h-screen bg-gray-100">
//         <Sidebar />
//         <div className="ml-64 p-6 flex justify-center items-center h-screen">
//           <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md text-center">
//             <FiAlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
//             <h2 className="text-xl font-bold text-gray-800 mb-2">Failed to Load Dashboard</h2>
//             <p className="text-gray-500 mb-4">{error}</p>
//             <button
//               onClick={fetchStats}
//               className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition"
//             >
//               Retry
//             </button>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-100">
//       <Sidebar />
//       <div className="ml-64 p-6">
//         {/* Hero Header */}
//         <div className="relative bg-gradient-to-r from-amber-500 via-orange-500 to-orange-600 rounded-2xl overflow-hidden mb-6 shadow-lg">
//           <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl transform translate-x-20 -translate-y-20"></div>
//           <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-2xl transform -translate-x-10 translate-y-10"></div>
//           <div className="relative px-8 py-6">
//             <div className="flex justify-between items-center flex-wrap gap-4">
//               <div>
//                 <div className="flex items-center gap-3 mb-2">
//                   <div className="bg-white/20 p-2 rounded-xl">
//                     <FiBarChart2 className="w-6 h-6 text-white" />
//                   </div>
//                   <div>
//                     <p className="text-orange-100 text-sm font-medium">{greeting}!</p>
//                     <h1 className="text-2xl font-bold text-white">Klashree Homz Admin</h1>
//                   </div>
//                 </div>
//                 <p className="text-orange-100/80 text-sm">Manage your premium towels & bedsheets store with ease.</p>
//                 <div className="mt-2 flex items-center gap-4 text-orange-100/60 text-xs">
//                   <span>🕐 {currentTime}</span>
//                   <span>📊 {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
//                 </div>
//               </div>
//               <div className="flex items-center gap-3">
//                 <button onClick={fetchStats} className="bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-white/30 transition">
//                   <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
//                   <span className="text-sm font-medium">Refresh</span>
//                 </button>
//                 <Link to="/admin/products/new" className="bg-white text-orange-600 px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-orange-50 transition shadow-lg">
//                   <FiPlusCircle className="w-4 h-4" />
//                   <span className="text-sm font-bold">Add Product</span>
//                 </Link>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Stats Cards */}
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
//           {statCards.map((card, index) => (
//             <div key={index} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-lg transition-all duration-300 group">
//               <div className="flex items-start justify-between">
//                 <div>
//                   <p className="text-gray-500 text-sm font-medium mb-1">{card.title}</p>
//                   <p className="text-2xl font-bold text-gray-800">{card.value}</p>
//                   <div className="flex items-center gap-1 mt-2">
//                     <span className="text-xs font-medium text-green-600">{card.change}</span>
//                     <span className="text-xs text-gray-400">vs last month</span>
//                   </div>
//                   <p className="text-xs text-gray-400 mt-1">{card.description}</p>
//                 </div>
//                 <div className={`w-12 h-12 rounded-xl ${card.bgColor} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
//                   <card.icon className={`w-6 h-6 ${card.textColor}`} />
//                 </div>
//               </div>
//               <div className="mt-3 w-full bg-gray-100 rounded-full h-1">
//                 <div className={`h-1 rounded-full bg-gradient-to-r ${card.color} w-3/4`}></div>
//               </div>
//             </div>
//           ))}
//         </div>

//         {/* Charts Row */}
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
//           {/* Revenue Trend */}
//           <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
//             <div className="flex items-center justify-between mb-4">
//               <div>
//                 <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
//                   <FiTrendingUp className="w-5 h-5 text-orange-500" />
//                   Revenue Trend
//                 </h3>
//                 <p className="text-sm text-gray-500">Last 7 days</p>
//               </div>
//               <div className="bg-orange-50 px-3 py-1 rounded-full">
//                 <span className="text-xs font-medium text-orange-600">+18%</span>
//               </div>
//             </div>
//             {renderChart(revenueData, () => (
//               <ResponsiveContainer width="100%" height={250}>
//                 <LineChart data={revenueData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
//                   <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
//                   <XAxis dataKey="name" stroke="#9CA3AF" fontSize={12} />
//                   <YAxis stroke="#9CA3AF" fontSize={12} />
//                   <Tooltip 
//                     contentStyle={{ background: 'white', borderRadius: '8px', border: '1px solid #e5e7eb' }} 
//                     formatter={(value: any) => {
//                       const num = Number(value);
//                       return isNaN(num) ? '₹0' : `₹${num.toLocaleString()}`;
//                     }}
//                   />
//                   <Legend />
//                   <Line type="monotone" dataKey="revenue" stroke="#F97316" strokeWidth={3} activeDot={{ r: 8 }} dot={{ r: 4, fill: '#F97316' }} />
//                 </LineChart>
//               </ResponsiveContainer>
//             ))}
//           </div>

//           {/* Order Status */}
//           <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
//             <div className="flex items-center justify-between mb-4">
//               <div>
//                 <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
//                   <FiPieChart className="w-5 h-5 text-purple-500" />
//                   Order Status
//                 </h3>
//                 <p className="text-sm text-gray-500">Distribution of orders</p>
//               </div>
//               <Link to="/admin/orders" className="text-xs text-orange-500 hover:underline font-medium">View all</Link>
//             </div>
//             {renderChart(orderStatusDataWithColors, () => (
//               <ResponsiveContainer width="100%" height={250}>
//                 <PieChart>
//                   <Pie
//                     data={orderStatusDataWithColors}
//                     cx="50%"
//                     cy="50%"
//                     innerRadius={60}
//                     outerRadius={90}
//                     fill="#8884d8"
//                     paddingAngle={2}
//                     dataKey="value"
//                   >
//                     {orderStatusDataWithColors.map((entry, index) => (
//                       <Cell key={`cell-${index}`} fill={entry.color} />
//                     ))}
//                   </Pie>
//                   <Tooltip 
//                     contentStyle={{ background: 'white', borderRadius: '8px', border: '1px solid #e5e7eb' }} 
//                     formatter={(value: any) => {
//                       const num = Number(value);
//                       return isNaN(num) ? '0 orders' : `${num} orders`;
//                     }}
//                   />
//                   <Legend verticalAlign="bottom" height={36} />
//                 </PieChart>
//               </ResponsiveContainer>
//             ))}
//           </div>
//         </div>

//         {/* Top Products & Quick Actions */}
//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
//           <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
//             <div className="flex items-center justify-between mb-4">
//               <div>
//                 <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
//                   <FiBarChart2 className="w-5 h-5 text-emerald-500" />
//                   Top Selling Products
//                 </h3>
//                 <p className="text-sm text-gray-500">By units sold</p>
//               </div>
//             </div>
//             {renderChart(topProducts, () => (
//               <ResponsiveContainer width="100%" height={250}>
//                 <BarChart data={topProducts} layout="vertical" margin={{ top: 5, right: 20, left: 60, bottom: 5 }}>
//                   <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
//                   <XAxis type="number" stroke="#9CA3AF" fontSize={12} />
//                   <YAxis dataKey="name" type="category" stroke="#9CA3AF" fontSize={12} />
//                   <Tooltip 
//                     contentStyle={{ background: 'white', borderRadius: '8px', border: '1px solid #e5e7eb' }} 
//                     formatter={(value: any) => {
//                       const num = Number(value);
//                       return isNaN(num) ? '0' : `${num} units`;
//                     }}
//                   />
//                   <Bar dataKey="sales" fill="#10B981" radius={[0, 4, 4, 0]} />
//                 </BarChart>
//               </ResponsiveContainer>
//             ))}
//           </div>

//           <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
//             <h3 className="text-lg font-bold text-gray-800 mb-4">Quick Actions</h3>
//             <div className="space-y-3">
//               <Link to="/admin/products/new" className="flex items-center justify-between p-3 bg-orange-50 rounded-xl hover:bg-orange-100 transition group">
//                 <div className="flex items-center gap-3">
//                   <FiPlusCircle className="w-5 h-5 text-orange-600" />
//                   <span className="font-medium text-gray-700">Add New Product</span>
//                 </div>
//                 <FiChevronRight className="w-4 h-4 text-orange-400 group-hover:translate-x-1 transition" />
//               </Link>
//               <Link to="/admin/orders" className="flex items-center justify-between p-3 bg-blue-50 rounded-xl hover:bg-blue-100 transition group">
//                 <div className="flex items-center gap-3">
//                   <FiEye className="w-5 h-5 text-blue-600" />
//                   <span className="font-medium text-gray-700">View All Orders</span>
//                 </div>
//                 <FiChevronRight className="w-4 h-4 text-blue-400 group-hover:translate-x-1 transition" />
//               </Link>
//               <Link to="/admin/users" className="flex items-center justify-between p-3 bg-purple-50 rounded-xl hover:bg-purple-100 transition group">
//                 <div className="flex items-center gap-3">
//                   <FiUserPlus className="w-5 h-5 text-purple-600" />
//                   <span className="font-medium text-gray-700">Manage Users</span>
//                 </div>
//                 <FiChevronRight className="w-4 h-4 text-purple-400 group-hover:translate-x-1 transition" />
//               </Link>
//               <div className="mt-4 pt-4 border-t border-gray-200">
//                 <div className="flex justify-between text-sm">
//                   <span className="text-gray-500">Active Products</span>
//                   <span className="font-bold text-gray-800">{stats?.activeProducts || 0}</span>
//                 </div>
//                 <div className="flex justify-between text-sm mt-1">
//                   <span className="text-gray-500">Categories</span>
//                   <span className="font-bold text-gray-800">{stats?.totalCategories || 0}</span>
//                 </div>
//                 <div className="flex justify-between text-sm mt-1">
//                   <span className="text-gray-500">Avg Order Value</span>
//                   <span className="font-bold text-gray-800">₹{(stats?.averageOrderValue || 0).toLocaleString()}</span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Recent Orders & Users */}
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//           {/* Recent Orders */}
//           <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
//             <div className="p-6 border-b border-gray-100 flex justify-between items-center">
//               <div>
//                 <h3 className="text-lg font-bold text-gray-800">Recent Orders</h3>
//                 <p className="text-sm text-gray-500">Latest transactions</p>
//               </div>
//               <Link to="/admin/orders" className="text-orange-500 hover:text-orange-600 text-sm font-medium flex items-center gap-1">
//                 View All
//                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
//                 </svg>
//               </Link>
//             </div>
//             <div className="overflow-x-auto">
//               <table className="w-full">
//                 <thead className="bg-gray-50/50">
//                   <tr>
//                     <th className="text-left py-3 px-4 text-gray-600 font-semibold text-sm">Order ID</th>
//                     <th className="text-left py-3 px-4 text-gray-600 font-semibold text-sm">Customer</th>
//                     <th className="text-left py-3 px-4 text-gray-600 font-semibold text-sm">Amount</th>
//                     <th className="text-left py-3 px-4 text-gray-600 font-semibold text-sm">Status</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {stats?.recentOrders && stats.recentOrders.length > 0 ? (
//                     stats.recentOrders.slice(0, 5).map((order: any) => (
//                       <tr key={order._id} className="border-b border-gray-100 hover:bg-gray-50/50 transition">
//                         <td className="py-3 px-4 font-mono text-sm text-gray-600">#{order._id.slice(-8)}</td>
//                         <td className="py-3 px-4 font-medium text-gray-800">
//                           {order.user?.fullName || order.user?.name || 'Guest'}
//                         </td>
//                         <td className="py-3 px-4 font-bold text-gray-800">
//                           ₹{order.totalAmount ?? 0}
//                         </td>
//                         <td className="py-3 px-4">
//                           <span className={`px-2 py-1 rounded-full text-xs font-medium ${
//                             (order.orderStatus || 'Pending') === 'Delivered' ? 'bg-green-100 text-green-700' :
//                             (order.orderStatus || 'Pending') === 'Processing' ? 'bg-blue-100 text-blue-700' :
//                             (order.orderStatus || 'Pending') === 'Shipped' ? 'bg-purple-100 text-purple-700' :
//                             (order.orderStatus || 'Pending') === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
//                             'bg-red-100 text-red-700'
//                           }`}>
//                             {order.orderStatus || 'Pending'}
//                           </span>
//                         </td>
//                       </tr>
//                     ))
//                   ) : (
//                     <tr>
//                       <td colSpan={4} className="text-center py-8 text-gray-500">
//                         <div className="flex flex-col items-center gap-2">
//                           <FiShoppingCart className="w-8 h-8 text-gray-300" />
//                           <p>No recent orders</p>
//                         </div>
//                       </td>
//                     </tr>
//                   )}
//                 </tbody>
//               </table>
//             </div>
//           </div>

//           {/* Recent Users */}
//           <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
//             <div className="p-6 border-b border-gray-100 flex justify-between items-center">
//               <div>
//                 <h3 className="text-lg font-bold text-gray-800">Recent Users</h3>
//                 <p className="text-sm text-gray-500">Newest customers</p>
//               </div>
//               <Link to="/admin/users" className="text-orange-500 hover:text-orange-600 text-sm font-medium flex items-center gap-1">
//                 View All
//                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
//                 </svg>
//               </Link>
//             </div>
//             <div className="divide-y divide-gray-100">
//               {stats?.recentUsers && stats.recentUsers.length > 0 ? (
//                 stats.recentUsers.slice(0, 5).map((user: any) => (
//                   <div key={user._id} className="flex items-center justify-between p-4 hover:bg-gray-50 transition">
//                     <div className="flex items-center gap-3">
//                       <div className="w-10 h-10 rounded-full bg-gradient-to-r from-orange-400 to-orange-500 flex items-center justify-center text-white font-bold text-sm">
//                         {(user.name || user.fullName || 'U').charAt(0).toUpperCase()}
//                       </div>
//                       <div>
//                         <p className="font-medium text-gray-800">{user.name || user.fullName || 'Unknown'}</p>
//                         <p className="text-sm text-gray-500">{user.email || ''}</p>
//                       </div>
//                     </div>
//                     <div className="text-right">
//                       <span className={`px-2 py-1 rounded-full text-xs font-medium ${
//                         user.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
//                       }`}>
//                         {user.isActive ? 'Active' : 'Inactive'}
//                       </span>
//                       <p className="text-xs text-gray-400 mt-1">
//                         {user.createdAt 
//                           ? new Date(user.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
//                           : 'N/A'
//                         }
//                       </p>
//                     </div>
//                   </div>
//                 ))
//               ) : (
//                 <div className="text-center py-8 text-gray-500">
//                   <div className="flex flex-col items-center gap-2">
//                     <FiUsers className="w-8 h-8 text-gray-300" />
//                     <p>No recent users</p>
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>

//         {/* Footer */}
//         <div className="mt-6 text-center">
//           <p className="text-sm text-gray-400">
//             <span className="font-medium text-orange-500">🧺 Klashree Homz</span> — 
//             <span className="ml-1">Premium Towels &amp; Bed Sheets</span>
//           </p>
//           <p className="text-xs text-gray-400 mt-1">
//             © {new Date().getFullYear()} Klashree Homz. All rights reserved.
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Dashboard;









import { useState, useEffect } from 'react';
import Sidebar from '../../components/admin/Sidebar';
import { adminApi } from '../../api/adminApi';
import { 
  FiPackage, 
  FiShoppingCart, 
  FiUsers, 
  FiDollarSign, 
  FiTrendingUp, 
  FiRefreshCw,
  FiBarChart2,
  FiPieChart,
  FiPlusCircle,
  FiEye,
  FiUserPlus,
  FiChevronRight,
  FiAlertCircle
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar
} from 'recharts';

// ✅ Local DashboardStats interface
interface DashboardStats {
  totalProducts: number;
  totalOrders: number;
  totalUsers: number;
  totalAdmins: number;
  totalRevenue: number;
  totalCategories: number;
  activeProducts: number;
  activeUsers: number;
  averageOrderValue: number;
  pendingOrders: number;
  processingOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  recentOrders: any[];
  recentUsers: any[];
}

const COLORS = ['#F97316', '#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

const dummyRevenueData = [
  { name: 'Mon', revenue: 4000 },
  { name: 'Tue', revenue: 3000 },
  { name: 'Wed', revenue: 5000 },
  { name: 'Thu', revenue: 7000 },
  { name: 'Fri', revenue: 6000 },
  { name: 'Sat', revenue: 8000 },
  { name: 'Sun', revenue: 4500 },
];

const dummyOrderStatus = [
  { name: 'Pending', value: 0 },
  { name: 'Processing', value: 0 },
  { name: 'Shipped', value: 0 },
  { name: 'Delivered', value: 0 },
];

const dummyTopProducts = [
  { name: 'Luxury Bedsheet', sales: 120 },
  { name: 'Premium Towel', sales: 95 },
  { name: 'Bath Mat', sales: 70 },
  { name: 'Duvet Cover', sales: 55 },
  { name: 'Pillow Cover', sales: 40 },
];

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [greeting, setGreeting] = useState('');
  const [currentTime, setCurrentTime] = useState('');
  const [orderStatusData, setOrderStatusData] = useState(dummyOrderStatus);
  const [revenueData] = useState(dummyRevenueData);
  const [topProducts] = useState(dummyTopProducts);

  useEffect(() => {
    fetchStats();
    setGreeting(getGreeting());
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminApi.getStats();
      console.log('📊 Dashboard stats from API:', data);

      setStats({
        totalProducts: data?.totalProducts ?? 0,
        totalOrders: data?.totalOrders ?? 0,
        totalUsers: data?.totalUsers ?? 0,
        totalAdmins: data?.totalAdmins ?? 0,
        totalRevenue: data?.totalRevenue ?? 0,
        totalCategories: data?.totalCategories ?? 0,
        activeProducts: data?.activeProducts ?? 0,
        activeUsers: data?.activeUsers ?? 0,
        averageOrderValue: data?.averageOrderValue ?? 0,
        pendingOrders: data?.pendingOrders ?? 0,
        processingOrders: data?.processingOrders ?? 0,
        shippedOrders: data?.shippedOrders ?? 0,
        deliveredOrders: data?.deliveredOrders ?? 0,
        recentOrders: data?.recentOrders ?? [],
        recentUsers: data?.recentUsers ?? []
      });

      if (data?.pendingOrders !== undefined) {
        setOrderStatusData([
          { name: 'Pending', value: data.pendingOrders || 0 },
          { name: 'Processing', value: data.processingOrders || 0 },
          { name: 'Shipped', value: data.shippedOrders || 0 },
          { name: 'Delivered', value: data.deliveredOrders || 0 },
        ]);
      }

    } catch (err: any) {
      console.error('❌ Error fetching stats:', err);
      setError(err?.message || 'Failed to load dashboard data');
      toast.error('Failed to fetch dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { 
      title: 'Total Revenue', 
      value: `₹${(stats?.totalRevenue || 0).toLocaleString()}`, 
      icon: FiDollarSign, 
      color: 'from-orange-500 to-orange-600',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-600',
      change: '+22%',
      description: 'Total earnings'
    },
    { 
      title: 'Total Orders', 
      value: stats?.totalOrders || 0, 
      icon: FiShoppingCart, 
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
      change: '+8%',
      description: 'Orders placed'
    },
    { 
      title: 'Total Users', 
      value: stats?.totalUsers || 0, 
      icon: FiUsers, 
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-600',
      change: '+15%',
      description: 'Registered customers'
    },
    { 
      title: 'Products', 
      value: stats?.totalProducts || 0, 
      icon: FiPackage, 
      color: 'from-emerald-500 to-emerald-600',
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-600',
      change: '+12%',
      description: 'Active products'
    },
  ];

  const orderStatusDataWithColors = orderStatusData.map((item, index) => ({
    ...item,
    color: COLORS[index % COLORS.length]
  }));

  const renderChart = (data: any[], renderFn: () => React.ReactNode) => {
    if (!data || data.length === 0) {
      return (
        <div className="flex items-center justify-center h-[250px] text-gray-400 text-sm">
          No data available
        </div>
      );
    }
    return renderFn();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Sidebar />
        <div className="ml-64 p-6 flex justify-center items-center h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-orange-500 mx-auto"></div>
            <p className="mt-4 text-gray-600 font-medium">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Sidebar />
        <div className="ml-64 p-6 flex justify-center items-center h-screen">
          <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md text-center">
            <FiAlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-800 mb-2">Failed to Load Dashboard</h2>
            <p className="text-gray-500 mb-4">{error}</p>
            <button
              onClick={fetchStats}
              className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Sidebar />
      <div className="ml-64 p-6">
        {/* Hero Header */}
        <div className="relative bg-gradient-to-r from-amber-500 via-orange-500 to-orange-600 rounded-2xl overflow-hidden mb-6 shadow-lg">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl transform translate-x-20 -translate-y-20"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-2xl transform -translate-x-10 translate-y-10"></div>
          <div className="relative px-8 py-6">
            <div className="flex justify-between items-center flex-wrap gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="bg-white/20 p-2 rounded-xl">
                    <FiBarChart2 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-orange-100 text-sm font-medium">{greeting}!</p>
                    <h1 className="text-2xl font-bold text-white">Kalashree Homz Admin</h1>
                  </div>
                </div>
                <p className="text-orange-100/80 text-sm">Manage your premium towels & bedsheets store with ease.</p>
                <div className="mt-2 flex items-center gap-4 text-orange-100/60 text-xs">
                  <span>🕐 {currentTime}</span>
                  <span>📊 {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={fetchStats} className="bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-white/30 transition">
                  <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  <span className="text-sm font-medium">Refresh</span>
                </button>
                <Link to="/admin/products/new" className="bg-white text-orange-600 px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-orange-50 transition shadow-lg">
                  <FiPlusCircle className="w-4 h-4" />
                  <span className="text-sm font-bold">Add Product</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          {statCards.map((card, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-lg transition-all duration-300 group">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium mb-1">{card.title}</p>
                  <p className="text-2xl font-bold text-gray-800">{card.value}</p>
                  <div className="flex items-center gap-1 mt-2">
                    <span className="text-xs font-medium text-green-600">{card.change}</span>
                    <span className="text-xs text-gray-400">vs last month</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">{card.description}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl ${card.bgColor} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                  <card.icon className={`w-6 h-6 ${card.textColor}`} />
                </div>
              </div>
              <div className="mt-3 w-full bg-gray-100 rounded-full h-1">
                <div className={`h-1 rounded-full bg-gradient-to-r ${card.color} w-3/4`}></div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Revenue Trend */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                  <FiTrendingUp className="w-5 h-5 text-orange-500" />
                  Revenue Trend
                </h3>
                <p className="text-sm text-gray-500">Last 7 days</p>
              </div>
              <div className="bg-orange-50 px-3 py-1 rounded-full">
                <span className="text-xs font-medium text-orange-600">+18%</span>
              </div>
            </div>
            {renderChart(revenueData, () => (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={revenueData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" stroke="#9CA3AF" fontSize={12} />
                  <YAxis stroke="#9CA3AF" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ background: 'white', borderRadius: '8px', border: '1px solid #e5e7eb' }} 
                    formatter={(value: any) => {
                      const num = Number(value);
                      return isNaN(num) ? '₹0' : `₹${num.toLocaleString()}`;
                    }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="revenue" stroke="#F97316" strokeWidth={3} activeDot={{ r: 8 }} dot={{ r: 4, fill: '#F97316' }} />
                </LineChart>
              </ResponsiveContainer>
            ))}
          </div>

          {/* Order Status */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                  <FiPieChart className="w-5 h-5 text-purple-500" />
                  Order Status
                </h3>
                <p className="text-sm text-gray-500">Distribution of orders</p>
              </div>
              <Link to="/admin/orders" className="text-xs text-orange-500 hover:underline font-medium">View all</Link>
            </div>
            {renderChart(orderStatusDataWithColors, () => (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={orderStatusDataWithColors}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    fill="#8884d8"
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {orderStatusDataWithColors.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ background: 'white', borderRadius: '8px', border: '1px solid #e5e7eb' }} 
                    formatter={(value: any) => {
                      const num = Number(value);
                      return isNaN(num) ? '0 orders' : `${num} orders`;
                    }}
                  />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            ))}
          </div>
        </div>

        {/* Top Products & Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                  <FiBarChart2 className="w-5 h-5 text-emerald-500" />
                  Top Selling Products
                </h3>
                <p className="text-sm text-gray-500">By units sold</p>
              </div>
            </div>
            {renderChart(topProducts, () => (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={topProducts} layout="vertical" margin={{ top: 5, right: 20, left: 60, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                  <XAxis type="number" stroke="#9CA3AF" fontSize={12} />
                  <YAxis dataKey="name" type="category" stroke="#9CA3AF" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ background: 'white', borderRadius: '8px', border: '1px solid #e5e7eb' }} 
                    formatter={(value: any) => {
                      const num = Number(value);
                      return isNaN(num) ? '0' : `${num} units`;
                    }}
                  />
                  <Bar dataKey="sales" fill="#10B981" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ))}
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Link to="/admin/products/new" className="flex items-center justify-between p-3 bg-orange-50 rounded-xl hover:bg-orange-100 transition group">
                <div className="flex items-center gap-3">
                  <FiPlusCircle className="w-5 h-5 text-orange-600" />
                  <span className="font-medium text-gray-700">Add New Product</span>
                </div>
                <FiChevronRight className="w-4 h-4 text-orange-400 group-hover:translate-x-1 transition" />
              </Link>
              <Link to="/admin/orders" className="flex items-center justify-between p-3 bg-blue-50 rounded-xl hover:bg-blue-100 transition group">
                <div className="flex items-center gap-3">
                  <FiEye className="w-5 h-5 text-blue-600" />
                  <span className="font-medium text-gray-700">View All Orders</span>
                </div>
                <FiChevronRight className="w-4 h-4 text-blue-400 group-hover:translate-x-1 transition" />
              </Link>
              <Link to="/admin/users" className="flex items-center justify-between p-3 bg-purple-50 rounded-xl hover:bg-purple-100 transition group">
                <div className="flex items-center gap-3">
                  <FiUserPlus className="w-5 h-5 text-purple-600" />
                  <span className="font-medium text-gray-700">Manage Users</span>
                </div>
                <FiChevronRight className="w-4 h-4 text-purple-400 group-hover:translate-x-1 transition" />
              </Link>
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Active Products</span>
                  <span className="font-bold text-gray-800">{stats?.activeProducts || 0}</span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-gray-500">Categories</span>
                  <span className="font-bold text-gray-800">{stats?.totalCategories || 0}</span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-gray-500">Avg Order Value</span>
                  <span className="font-bold text-gray-800">₹{(stats?.averageOrderValue || 0).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Orders & Users */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Orders */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-gray-800">Recent Orders</h3>
                <p className="text-sm text-gray-500">Latest transactions</p>
              </div>
              <Link to="/admin/orders" className="text-orange-500 hover:text-orange-600 text-sm font-medium flex items-center gap-1">
                View All
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50/50">
                  <tr>
                    <th className="text-left py-3 px-4 text-gray-600 font-semibold text-sm">Order ID</th>
                    <th className="text-left py-3 px-4 text-gray-600 font-semibold text-sm">Customer</th>
                    <th className="text-left py-3 px-4 text-gray-600 font-semibold text-sm">Amount</th>
                    <th className="text-left py-3 px-4 text-gray-600 font-semibold text-sm">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stats?.recentOrders && stats.recentOrders.length > 0 ? (
                    stats.recentOrders.slice(0, 5).map((order: any) => (
                      <tr key={order._id} className="border-b border-gray-100 hover:bg-gray-50/50 transition">
                        <td className="py-3 px-4 font-mono text-sm text-gray-600">#{order._id.slice(-8)}</td>
                        <td className="py-3 px-4 font-medium text-gray-800">
                          {order.user?.fullName || order.user?.name || 'Guest'}
                        </td>
                        <td className="py-3 px-4 font-bold text-gray-800">
                          ₹{order.totalAmount ?? 0}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            (order.orderStatus || 'Pending') === 'Delivered' ? 'bg-green-100 text-green-700' :
                            (order.orderStatus || 'Pending') === 'Processing' ? 'bg-blue-100 text-blue-700' :
                            (order.orderStatus || 'Pending') === 'Shipped' ? 'bg-purple-100 text-purple-700' :
                            (order.orderStatus || 'Pending') === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {order.orderStatus || 'Pending'}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="text-center py-8 text-gray-500">
                        <div className="flex flex-col items-center gap-2">
                          <FiShoppingCart className="w-8 h-8 text-gray-300" />
                          <p>No recent orders</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Users */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-gray-800">Recent Users</h3>
                <p className="text-sm text-gray-500">Newest customers</p>
              </div>
              <Link to="/admin/users" className="text-orange-500 hover:text-orange-600 text-sm font-medium flex items-center gap-1">
                View All
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
            <div className="divide-y divide-gray-100">
              {stats?.recentUsers && stats.recentUsers.length > 0 ? (
                stats.recentUsers.slice(0, 5).map((user: any) => (
                  <div key={user._id} className="flex items-center justify-between p-4 hover:bg-gray-50 transition">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-r from-orange-400 to-orange-500 flex items-center justify-center text-white font-bold text-sm">
                        {(user.name || user.fullName || 'U').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{user.name || user.fullName || 'Unknown'}</p>
                        <p className="text-sm text-gray-500">{user.email || ''}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        user.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                      <p className="text-xs text-gray-400 mt-1">
                        {user.createdAt 
                          ? new Date(user.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
                          : 'N/A'
                        }
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <div className="flex flex-col items-center gap-2">
                    <FiUsers className="w-8 h-8 text-gray-300" />
                    <p>No recent users</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-400">
            <span className="font-medium text-orange-500">🧺 Klashree Homz</span> — 
            <span className="ml-1">Premium Towels &amp; Bed Sheets</span>
          </p>
          <p className="text-xs text-gray-400 mt-1">
            © {new Date().getFullYear()} Klashree Homz. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
