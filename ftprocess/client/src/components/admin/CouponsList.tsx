// // src/pages/admin/CouponsList.tsx
// import React, { useState, useEffect } from 'react';
// import { Link } from 'react-router-dom';
// import { adminApi } from '../../api/adminApi';
// import Sidebar from '../../components/admin/Sidebar';
// import toast from 'react-hot-toast';
// import { FiPlus, FiEdit2, FiTrash2, FiToggleLeft, FiToggleRight, FiSearch } from 'react-icons/fi';

// // ✅ Define Coupon Interface
// interface Coupon {
//   _id: string;
//   code: string;
//   discountType: 'percentage' | 'fixed';
//   discountValue: number;
//   minOrderAmount: number;
//   maxDiscount: number | null;
//   startDate: string;
//   endDate: string;
//   usageLimit: number | null;
//   perUserLimit: number;
//   isActive: boolean;
//   usedCount: number;
// }

// export default function CouponsList() {
//   const [coupons, setCoupons] = useState<Coupon[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [search, setSearch] = useState('');
//   const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');

//   useEffect(() => {
//     fetchCoupons();
//   }, []);

//   const fetchCoupons = async () => {
//     try {
//       setLoading(true);
//       const res = await adminApi.getCoupons();
//       // ✅ Safely extract coupon array
//       const couponData = res?.data || res || [];
//       setCoupons(Array.isArray(couponData) ? couponData : []);
//     } catch (error: any) {
//       console.error('Fetch coupons error:', error);
//       toast.error(error?.message || 'Failed to load coupons');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const toggleStatus = async (id: string) => {
//     try {
//       await adminApi.toggleCouponStatus(id);
//       toast.success('Coupon status updated');
//       fetchCoupons();
//     } catch (error: any) {
//       toast.error(error?.message || 'Failed to update status');
//     }
//   };

//   const deleteCoupon = async (id: string) => {
//     if (!confirm('Are you sure you want to delete this coupon?')) return;
//     try {
//       await adminApi.deleteCoupon(id);
//       toast.success('Coupon deleted');
//       fetchCoupons();
//     } catch (error: any) {
//       toast.error(error?.message || 'Failed to delete');
//     }
//   };

//   // ✅ Filter with proper typing
//   const filtered = coupons.filter((coupon) => {
//     const matchSearch = coupon.code.toLowerCase().includes(search.toLowerCase());
//     const matchFilter = filter === 'all' 
//       ? true 
//       : filter === 'active' 
//       ? coupon.isActive 
//       : !coupon.isActive;
//     return matchSearch && matchFilter;
//   });

//   if (loading) {
//     return (
//       <div className="flex min-h-screen bg-gray-50">
//         <Sidebar />
//         <div className="flex-1 ml-64 p-6 flex items-center justify-center">
//           <div className="text-gray-500">Loading coupons...</div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="flex min-h-screen bg-gray-50">
//       <Sidebar />
//       <div className="flex-1 ml-64 p-6">
//         <div className="flex justify-between items-center mb-6">
//           <h1 className="text-2xl font-bold text-gray-800">🎟️ Coupons</h1>
//           <Link
//             to="/admin/coupons/create"
//             className="bg-orange-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-orange-600 transition"
//           >
//             <FiPlus /> Add Coupon
//           </Link>
//         </div>

//         <div className="bg-white rounded-xl shadow-sm p-4 mb-6 flex flex-wrap gap-4">
//           <div className="flex-1 min-w-[200px] relative">
//             <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
//             <input
//               type="text"
//               placeholder="Search coupons..."
//               value={search}
//               onChange={(e) => setSearch(e.target.value)}
//               className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
//             />
//           </div>
//           <select
//             value={filter}
//             onChange={(e) => setFilter(e.target.value as typeof filter)}
//             className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
//           >
//             <option value="all">All</option>
//             <option value="active">Active</option>
//             <option value="inactive">Inactive</option>
//           </select>
//         </div>

//         <div className="bg-white rounded-xl shadow-sm overflow-hidden">
//           <table className="w-full">
//             <thead className="bg-gray-50 border-b">
//               <tr>
//                 <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Code</th>
//                 <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Discount</th>
//                 <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Min Order</th>
//                 <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Validity</th>
//                 <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Usage</th>
//                 <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Status</th>
//                 <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Actions</th>
//               </tr>
//             </thead>
//             <tbody>
//               {filtered.length === 0 ? (
//                 <tr>
//                   <td colSpan={7} className="text-center py-8 text-gray-500">No coupons found</td>
//                 </tr>
//               ) : (
//                 filtered.map((coupon) => (
//                   <tr key={coupon._id} className="border-b hover:bg-gray-50 transition">
//                     <td className="py-3 px-4 font-mono font-bold text-gray-800">{coupon.code}</td>
//                     <td className="py-3 px-4">
//                       {coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : `₹${coupon.discountValue}`}
//                       {coupon.maxDiscount && ` (max ₹${coupon.maxDiscount})`}
//                     </td>
//                     <td className="py-3 px-4">₹{coupon.minOrderAmount}</td>
//                     <td className="py-3 px-4 text-sm">
//                       {new Date(coupon.startDate).toLocaleDateString()} - {new Date(coupon.endDate).toLocaleDateString()}
//                     </td>
//                     <td className="py-3 px-4">{coupon.usedCount} / {coupon.usageLimit || '∞'}</td>
//                     <td className="py-3 px-4">
//                       <span
//                         className={`px-2 py-1 rounded-full text-xs font-medium ${
//                           coupon.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
//                         }`}
//                       >
//                         {coupon.isActive ? 'Active' : 'Inactive'}
//                       </span>
//                     </td>
//                     <td className="py-3 px-4">
//                       <div className="flex gap-2">
//                         <button
//                           onClick={() => toggleStatus(coupon._id)}
//                           className="text-gray-600 hover:text-orange-500 transition"
//                           title="Toggle Status"
//                         >
//                           {coupon.isActive ? <FiToggleRight className="w-5 h-5" /> : <FiToggleLeft className="w-5 h-5" />}
//                         </button>
//                         <Link
//                           to={`/admin/coupons/edit/${coupon._id}`}
//                           className="text-blue-600 hover:text-blue-800 transition"
//                           title="Edit"
//                         >
//                           <FiEdit2 className="w-5 h-5" />
//                         </Link>
//                         <button
//                           onClick={() => deleteCoupon(coupon._id)}
//                           className="text-red-600 hover:text-red-800 transition"
//                           title="Delete"
//                         >
//                           <FiTrash2 className="w-5 h-5" />
//                         </button>
//                       </div>
//                     </td>
//                   </tr>
//                 ))
//               )}
//             </tbody>
//           </table>
//         </div>
//       </div>
//     </div>
//   );
// }








// ✅ React import हटाया (नए JSX transform के लिए)
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import Sidebar from '../../components/admin/Sidebar';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiToggleLeft, FiToggleRight, FiSearch } from 'react-icons/fi';

interface Coupon {
  _id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: number | null;
  startDate: string;
  endDate: string;
  usageLimit: number | null;
  perUserLimit: number;
  isActive: boolean;
  usedCount: number;
}

export default function CouponsList() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getCoupons();
      const couponData = res?.data || res || [];
      setCoupons(Array.isArray(couponData) ? couponData : []);
    } catch (error: any) {
      console.error('Fetch coupons error:', error);
      toast.error(error?.message || 'Failed to load coupons');
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (id: string) => {
    try {
      await adminApi.toggleCouponStatus(id);
      toast.success('Coupon status updated');
      fetchCoupons();
    } catch (error: any) {
      toast.error(error?.message || 'Failed to update status');
    }
  };

  const deleteCoupon = async (id: string) => {
    if (!confirm('Are you sure you want to delete this coupon?')) return;
    try {
      await adminApi.deleteCoupon(id);
      toast.success('Coupon deleted');
      fetchCoupons();
    } catch (error: any) {
      toast.error(error?.message || 'Failed to delete');
    }
  };

  const filtered = coupons.filter((coupon) => {
    const matchSearch = coupon.code.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' 
      ? true 
      : filter === 'active' 
      ? coupon.isActive 
      : !coupon.isActive;
    return matchSearch && matchFilter;
  });

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 ml-64 p-6 flex items-center justify-center">
          <div className="text-gray-500">Loading coupons...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 ml-64 p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">🎟️ Coupons</h1>
          <Link
            to="/admin/coupons/create"
            className="bg-orange-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-orange-600 transition"
          >
            <FiPlus /> Add Coupon
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-4 mb-6 flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px] relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search coupons..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as typeof filter)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Code</th>
                <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Discount</th>
                <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Min Order</th>
                <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Validity</th>
                <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Usage</th>
                <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Status</th>
                <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-gray-500">No coupons found</td>
                </tr>
              ) : (
                filtered.map((coupon) => (
                  <tr key={coupon._id} className="border-b hover:bg-gray-50 transition">
                    <td className="py-3 px-4 font-mono font-bold text-gray-800">{coupon.code}</td>
                    <td className="py-3 px-4">
                      {coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : `₹${coupon.discountValue}`}
                      {coupon.maxDiscount && ` (max ₹${coupon.maxDiscount})`}
                    </td>
                    <td className="py-3 px-4">₹{coupon.minOrderAmount}</td>
                    <td className="py-3 px-4 text-sm">
                      {new Date(coupon.startDate).toLocaleDateString()} - {new Date(coupon.endDate).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">{coupon.usedCount} / {coupon.usageLimit || '∞'}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          coupon.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {coupon.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => toggleStatus(coupon._id)}
                          className="text-gray-600 hover:text-orange-500 transition"
                          title="Toggle Status"
                        >
                          {coupon.isActive ? <FiToggleRight className="w-5 h-5" /> : <FiToggleLeft className="w-5 h-5" />}
                        </button>
                        <Link
                          to={`/admin/coupons/edit/${coupon._id}`}
                          className="text-blue-600 hover:text-blue-800 transition"
                          title="Edit"
                        >
                          <FiEdit2 className="w-5 h-5" />
                        </Link>
                        <button
                          onClick={() => deleteCoupon(coupon._id)}
                          className="text-red-600 hover:text-red-800 transition"
                          title="Delete"
                        >
                          <FiTrash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
