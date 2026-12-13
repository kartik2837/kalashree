

// import React, { useState, useEffect } from 'react';
// import { Link } from 'react-router-dom';
// import Sidebar from '../../components/admin/Sidebar';
// import Header from '../../components/admin/Header';
// import { adminApi } from '../../api/adminApi';
// import { FiPlus, FiTrash2, FiEye, FiEyeOff, FiRefreshCw } from 'react-icons/fi';
// import toast from 'react-hot-toast';
// import { BASE_URL } from '../../api/apiClient';

// const BannersList: React.FC = () => {
//   // const navigate = useNavigate();
//   const [banners, setBanners] = useState<any[]>([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     fetchBanners();
//   }, []);

//   const fetchBanners = async () => {
//     try {
//       setLoading(true);
//       const response: any = await adminApi.getBanners();

//       let bannersArray: any[] = [];

//       if (response && response.data && Array.isArray(response.data)) {
//         bannersArray = response.data;
//       } else if (response && response.success && Array.isArray(response.data)) {
//         bannersArray = response.data;
//       } else if (Array.isArray(response)) {
//         bannersArray = response;
//       } else {
//         bannersArray = [];
//       }

//       setBanners(bannersArray);
//     } catch (error) {
//       console.error('Fetch error:', error);
//       toast.error('Failed to fetch banners');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleDelete = async (id: string) => {
//     if (window.confirm('Delete this banner?')) {
//       try {
//         await adminApi.deleteBanner(id);
//         toast.success('Banner deleted successfully');
//         fetchBanners();
//       } catch (error) {
//         toast.error('Delete failed');
//       }
//     }
//   };

//   const handleToggleStatus = async (id: string, currentStatus: boolean) => {
//     const formData = new FormData();
//     formData.append('isActive', String(!currentStatus));

//     try {
//       await adminApi.updateBanner(id, formData);
//       toast.success(`Banner ${!currentStatus ? 'activated' : 'deactivated'}`);
//       fetchBanners();
//     } catch (error) {
//       toast.error('Status update failed');
//     }
//   };

//   const getImageUrl = (path: string): string => {
//     if (!path) return '';
//     if (path.startsWith('http')) return path;
//     if (path.startsWith('/uploads/')) return `${BASE_URL}${path}`;
//     return `${BASE_URL}/uploads/${path}`;
//   };

//   if (loading) {
//     return (
//       <div className="flex">
//         <Sidebar />
//         <div className="flex-1 ml-64">
//           <Header />
//           <div className="p-6 bg-gray-50 min-h-screen">
//             <div className="flex justify-center items-center h-64">
//               <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-500"></div>
//               <p className="ml-2 text-gray-500">Loading banners...</p>
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="flex">
//       <Sidebar />
//       <div className="flex-1 ml-64">
//         <Header />
//         <div className="p-6 bg-gray-50 min-h-screen">
//           <div className="flex justify-between items-center mb-6">
//             <div>
//               <h1 className="text-2xl font-bold text-gray-800">Banners</h1>
//               <p className="text-gray-500 mt-1">Manage homepage banners</p>
//             </div>
//             <div className="flex gap-2">
//               <button
//                 onClick={fetchBanners}
//                 className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-200 transition"
//               >
//                 <FiRefreshCw size={16} />
//                 Refresh
//               </button>
//               <Link
//                 to="/admin/banners/add"
//                 className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:from-orange-600 hover:to-orange-700 transition"
//               >
//                 <FiPlus size={16} />
//                 Add Banner
//               </Link>
//             </div>
//           </div>

//           <div className="bg-white rounded-xl shadow-sm overflow-hidden">
//             <div className="overflow-x-auto">
//               <table className="w-full">
//                 <thead className="bg-gray-50 border-b border-gray-200">
//                   <tr>
//                     <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Image</th>
//                     <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Title</th>
//                     <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Status</th>
//                     <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Order</th>
//                     <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Created Date</th>
//                     <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Actions</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {banners.length === 0 ? (
//                     <tr>
//                       <td colSpan={6} className="text-center py-8 text-gray-500">
//                         No banners found
//                        </td>
//                      </tr>
//                   ) : (
//                     banners.map((banner) => (
//                       <tr key={banner._id} className="border-b border-gray-100 hover:bg-gray-50 transition">
//                         {/* Image */}
//                         <td className="py-3 px-4">
//                           <img
//                             src={getImageUrl(banner.image)}
//                             alt="Banner"
//                             className="w-12 h-12 object-cover rounded-lg"
//                             onError={(e: any) => {
//                               e.target.src = 'https://placehold.co/50x50/fe7c1a/white?text=No';
//                             }}
//                           />
//                         </td>

//                         {/* Title */}
//                         <td className="py-3 px-4">
//                           <span className="font-medium text-gray-800">
//                             {banner.title || 'Untitled Banner'}
//                           </span>
//                           {banner.subtitle && (
//                             <p className="text-xs text-gray-500 mt-1">{banner.subtitle}</p>
//                           )}
//                         </td>

//                         {/* Status */}
//                         <td className="py-3 px-4">
//                           <button
//                             onClick={() => handleToggleStatus(banner._id, banner.isActive)}
//                             className={`px-2 py-1 rounded-full text-xs font-semibold ${
//                               banner.isActive
//                                 ? 'bg-green-100 text-green-700'
//                                 : 'bg-red-100 text-red-700'
//                             }`}
//                           >
//                             {banner.isActive ? 'Active' : 'Inactive'}
//                           </button>
//                         </td>

//                         {/* Order */}
//                         <td className="py-3 px-4 text-gray-600 text-sm">
//                           {banner.order || 0}
//                         </td>

//                         {/* Created Date */}
//                         <td className="py-3 px-4 text-gray-600 text-sm">
//                           {banner.createdAt
//                             ? new Date(banner.createdAt).toLocaleDateString()
//                             : 'N/A'}
//                         </td>

//                         {/* Actions */}
//                         <td className="py-3 px-4">
//                           <div className="flex gap-2">
//                             <button
//                               onClick={() => handleToggleStatus(banner._id, banner.isActive)}
//                               className={`p-2 rounded-lg transition ${
//                                 banner.isActive
//                                   ? 'text-yellow-600 hover:bg-yellow-50'
//                                   : 'text-green-600 hover:bg-green-50'
//                               }`}
//                               title={banner.isActive ? 'Deactivate' : 'Activate'}
//                             >
//                               {banner.isActive ? <FiEyeOff size={16} /> : <FiEye size={16} />}
//                             </button>
//                             <button
//                               onClick={() => handleDelete(banner._id)}
//                               className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
//                               title="Delete"
//                             >
//                               <FiTrash2 size={16} />
//                             </button>
//                           </div>
//                         </td>
//                        </tr>
//                     ))
//                   )}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default BannersList;









// import React, { useState, useEffect } from 'react';
// import { Link } from 'react-router-dom';
// import Sidebar from '../../components/admin/Sidebar';
// import Header from '../../components/admin/Header';
// import { adminApi } from '../../api/adminApi';
// import { FiPlus, FiTrash2, FiEye, FiEyeOff, FiRefreshCw, FiVideo, FiImage } from 'react-icons/fi';
// import toast from 'react-hot-toast';
// import { BASE_URL } from '../../api/apiClient';

// interface Banner {
//   _id: string;
//   title?: string;
//   subtitle?: string;
//   buttonText?: string;
//   buttonLink?: string;
//   order?: number;
//   isActive?: boolean;
//   image?: string;
//   media?: {
//     type: 'image' | 'video';
//     url: string;
//     publicId?: string;
//     thumbnail?: string;
//   };
//   createdAt?: string;
// }

// const BannersList: React.FC = () => {
//   const [banners, setBanners] = useState<Banner[]>([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     fetchBanners();
//   }, []);

//   const fetchBanners = async () => {
//     try {
//       setLoading(true);
//       const response: any = await adminApi.getBanners();

//       let bannersArray: Banner[] = [];

//       if (response && response.data && Array.isArray(response.data)) {
//         bannersArray = response.data;
//       } else if (response && response.success && Array.isArray(response.data)) {
//         bannersArray = response.data;
//       } else if (Array.isArray(response)) {
//         bannersArray = response;
//       } else {
//         bannersArray = [];
//       }

//       setBanners(bannersArray);
//     } catch (error) {
//       console.error('Fetch error:', error);
//       toast.error('Failed to fetch banners');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleDelete = async (id: string) => {
//     if (window.confirm('Delete this banner?')) {
//       try {
//         await adminApi.deleteBanner(id);
//         toast.success('Banner deleted successfully');
//         fetchBanners();
//       } catch (error) {
//         toast.error('Delete failed');
//       }
//     }
//   };

//   const handleToggleStatus = async (id: string, currentStatus: boolean) => {
//     const formData = new FormData();
//     formData.append('isActive', String(!currentStatus));

//     try {
//       await adminApi.updateBanner(id, formData);
//       toast.success(`Banner ${!currentStatus ? 'activated' : 'deactivated'}`);
//       fetchBanners();
//     } catch (error) {
//       toast.error('Status update failed');
//     }
//   };

//   // ✅ Get media URL – first check media, then fallback to image
//   const getMediaUrl = (banner: Banner): string => {
//     // If media exists and has a url, use it
//     if (banner.media && banner.media.url) {
//       // For video, if thumbnail exists use it, else video URL
//       if (banner.media.type === 'video') {
//         return banner.media.thumbnail || banner.media.url;
//       }
//       return banner.media.url;
//     }

//     // Fallback to legacy image field
//     if (banner.image) {
//       if (banner.image.startsWith('http')) return banner.image;
//       if (banner.image.startsWith('/uploads/')) return `${BASE_URL}${banner.image}`;
//       if (banner.image.startsWith('uploads/')) return `${BASE_URL}/${banner.image}`;
//       return `${BASE_URL}/uploads/${banner.image}`;
//     }

//     // Final fallback
//     return 'https://placehold.co/50x50/fe7c1a/white?text=No';
//   };

//   // ✅ Check if media is video
//   const isMediaVideo = (banner: Banner): boolean => {
//     return banner.media?.type === 'video';
//   };

//   // ✅ Check if media exists at all
//   const hasMedia = (banner: Banner): boolean => {
//     return !!banner.media && !!banner.media.url;
//   };

//   if (loading) {
//     return (
//       <div className="flex">
//         <Sidebar />
//         <div className="flex-1 ml-64">
//           <Header />
//           <div className="p-6 bg-gray-50 min-h-screen">
//             <div className="flex justify-center items-center h-64">
//               <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-500"></div>
//               <p className="ml-2 text-gray-500">Loading banners...</p>
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="flex">
//       <Sidebar />
//       <div className="flex-1 ml-64">
//         <Header />
//         <div className="p-6 bg-gray-50 min-h-screen">
//           <div className="flex justify-between items-center mb-6">
//             <div>
//               <h1 className="text-2xl font-bold text-gray-800">Banners</h1>
//               <p className="text-gray-500 mt-1">Manage homepage banners (images & videos)</p>
//             </div>
//             <div className="flex gap-2">
//               <button
//                 onClick={fetchBanners}
//                 className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-200 transition"
//               >
//                 <FiRefreshCw size={16} />
//                 Refresh
//               </button>
//               <Link
//                 to="/admin/banners/add"
//                 className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:from-orange-600 hover:to-orange-700 transition"
//               >
//                 <FiPlus size={16} />
//                 Add Banner
//               </Link>
//             </div>
//           </div>

//           <div className="bg-white rounded-xl shadow-sm overflow-hidden">
//             <div className="overflow-x-auto">
//               <table className="w-full">
//                 <thead className="bg-gray-50 border-b border-gray-200">
//                   <tr>
//                     <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Media</th>
//                     <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Title</th>
//                     <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Status</th>
//                     <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Order</th>
//                     <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Created</th>
//                     <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Actions</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {banners.length === 0 ? (
//                     <tr>
//                       <td colSpan={6} className="text-center py-8 text-gray-500">
//                         No banners found
//                       </td>
//                     </tr>
//                   ) : (
//                     banners.map((banner) => {
//                       const mediaUrl = getMediaUrl(banner);
//                       const isVideo = isMediaVideo(banner);
//                       const hasValidMedia = hasMedia(banner);

//                       return (
//                         <tr key={banner._id} className="border-b border-gray-100 hover:bg-gray-50 transition">
//                           {/* Media Thumbnail */}
//                           <td className="py-3 px-4">
//                             <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
//                               {isVideo ? (
//                                 // Video thumbnail with play icon
//                                 <div className="relative w-full h-full">
//                                   <img
//                                     src={mediaUrl}
//                                     alt="Video thumbnail"
//                                     className="w-full h-full object-cover"
//                                     onError={(e) => {
//                                       (e.target as HTMLImageElement).src = 'https://placehold.co/50x50/fe7c1a/white?text=Video';
//                                     }}
//                                   />
//                                   <div className="absolute inset-0 flex items-center justify-center bg-black/30">
//                                     <FiVideo className="w-5 h-5 text-white" />
//                                   </div>
//                                 </div>
//                               ) : (
//                                 // Image or legacy image
//                                 <img
//                                   src={mediaUrl}
//                                   alt="Banner"
//                                   className="w-full h-full object-cover"
//                                   onError={(e) => {
//                                     // Fallback placeholder on error
//                                     (e.target as HTMLImageElement).src = 'https://placehold.co/50x50/fe7c1a/white?text=No';
//                                   }}
//                                 />
//                               )}
//                               {/* Show type icon overlay */}
//                               {hasValidMedia && !isVideo && (
//                                 <div className="absolute bottom-0 right-0 bg-black/60 p-0.5 rounded-tl">
//                                   <FiImage className="w-3 h-3 text-white" />
//                                 </div>
//                               )}
//                               {isVideo && (
//                                 <div className="absolute bottom-0 right-0 bg-black/60 p-0.5 rounded-tl">
//                                   <FiVideo className="w-3 h-3 text-white" />
//                                 </div>
//                               )}
//                             </div>
//                           </td>

//                           {/* Title */}
//                           <td className="py-3 px-4">
//                             <span className="font-medium text-gray-800">
//                               {banner.title || 'Untitled Banner'}
//                             </span>
//                             {banner.subtitle && (
//                               <p className="text-xs text-gray-500 mt-1">{banner.subtitle}</p>
//                             )}
//                           </td>

//                           {/* Status */}
//                           <td className="py-3 px-4">
//                             <button
//                               onClick={() => handleToggleStatus(banner._id, banner.isActive ?? false)}
//                               className={`px-2 py-1 rounded-full text-xs font-semibold ${
//                                 banner.isActive
//                                   ? 'bg-green-100 text-green-700'
//                                   : 'bg-red-100 text-red-700'
//                               }`}
//                             >
//                               {banner.isActive ? 'Active' : 'Inactive'}
//                             </button>
//                           </td>

//                           {/* Order */}
//                           <td className="py-3 px-4 text-gray-600 text-sm">
//                             {banner.order ?? 0}
//                           </td>

//                           {/* Created Date */}
//                           <td className="py-3 px-4 text-gray-600 text-sm">
//                             {banner.createdAt
//                               ? new Date(banner.createdAt).toLocaleDateString()
//                               : 'N/A'}
//                           </td>

//                           {/* Actions */}
//                           <td className="py-3 px-4">
//                             <div className="flex gap-2">
//                               <Link
//                                 to={`/admin/banners/edit/${banner._id}`}
//                                 className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
//                                 title="Edit"
//                               >
//                                 <FiEye size={16} />
//                               </Link>
//                               <button
//                                 onClick={() => handleToggleStatus(banner._id, banner.isActive ?? false)}
//                                 className={`p-2 rounded-lg transition ${
//                                   banner.isActive
//                                     ? 'text-yellow-600 hover:bg-yellow-50'
//                                     : 'text-green-600 hover:bg-green-50'
//                                 }`}
//                                 title={banner.isActive ? 'Deactivate' : 'Activate'}
//                               >
//                                 {banner.isActive ? <FiEyeOff size={16} /> : <FiEye size={16} />}
//                               </button>
//                               <button
//                                 onClick={() => handleDelete(banner._id)}
//                                 className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
//                                 title="Delete"
//                               >
//                                 <FiTrash2 size={16} />
//                               </button>
//                             </div>
//                           </td>
//                         </tr>
//                       );
//                     })
//                   )}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default BannersList;








import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/admin/Sidebar';
import Header from '../../components/admin/Header';
import { adminApi } from '../../api/adminApi';
import { FiPlus, FiTrash2, FiEye, FiEyeOff, FiRefreshCw, FiVideo, FiImage } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { BASE_URL } from '../../api/apiClient';

interface Banner {
  _id: string;
  title?: string;
  subtitle?: string;
  buttonText?: string;
  buttonLink?: string;
  order?: number;
  isActive?: boolean;
  image?: string;
  media?: {
    type: 'image' | 'video';
    url: string;
    publicId?: string;
    thumbnail?: string;
  };
  createdAt?: string;
}

const BannersList: React.FC = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      setLoading(true);
      const response: any = await adminApi.getBanners();

      let bannersArray: Banner[] = [];

      if (response && response.data && Array.isArray(response.data)) {
        bannersArray = response.data;
      } else if (response && response.success && Array.isArray(response.data)) {
        bannersArray = response.data;
      } else if (Array.isArray(response)) {
        bannersArray = response;
      } else {
        bannersArray = [];
      }

      setBanners(bannersArray);
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error('Failed to fetch banners');
    } finally {
      setLoading(false);
    }
  };

  // 🔥 Updated delete handler with validation and better logging
  const handleDelete = async (id: string) => {
    console.log('🔍 Attempting to delete banner with ID:', id);

    if (!id) {
      toast.error('Invalid banner ID – cannot delete');
      return;
    }

    // Optional: basic ObjectId format check (24 hex characters)
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      toast.error('Invalid banner ID format');
      return;
    }

    if (!window.confirm('Delete this banner permanently?')) {
      return;
    }

    try {
      await adminApi.deleteBanner(id);
      toast.success('Banner deleted successfully');
      fetchBanners(); // refresh list
    } catch (error: any) {
      console.error('❌ Delete error:', error);
      const msg = error?.response?.data?.message || error?.message || 'Delete failed';
      toast.error(`Delete failed: ${msg}`);
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    const formData = new FormData();
    formData.append('isActive', String(!currentStatus));

    try {
      await adminApi.updateBanner(id, formData);
      toast.success(`Banner ${!currentStatus ? 'activated' : 'deactivated'}`);
      fetchBanners();
    } catch (error) {
      toast.error('Status update failed');
    }
  };

  // ✅ Get media URL – first check media, then fallback to image
  const getMediaUrl = (banner: Banner): string => {
    if (banner.media && banner.media.url) {
      if (banner.media.type === 'video') {
        return banner.media.thumbnail || banner.media.url;
      }
      return banner.media.url;
    }

    if (banner.image) {
      if (banner.image.startsWith('http')) return banner.image;
      if (banner.image.startsWith('/uploads/')) return `${BASE_URL}${banner.image}`;
      if (banner.image.startsWith('uploads/')) return `${BASE_URL}/${banner.image}`;
      return `${BASE_URL}/uploads/${banner.image}`;
    }

    return 'https://placehold.co/50x50/fe7c1a/white?text=No';
  };

  const isMediaVideo = (banner: Banner): boolean => {
    return banner.media?.type === 'video';
  };

  const hasMedia = (banner: Banner): boolean => {
    return !!banner.media && !!banner.media.url;
  };

  if (loading) {
    return (
      <div className="flex">
        <Sidebar />
        <div className="flex-1 ml-64">
          <Header />
          <div className="p-6 bg-gray-50 min-h-screen">
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-500"></div>
              <p className="ml-2 text-gray-500">Loading banners...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Header />
        <div className="p-6 bg-gray-50 min-h-screen">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Banners</h1>
              <p className="text-gray-500 mt-1">Manage homepage banners (images & videos)</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={fetchBanners}
                className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-200 transition"
              >
                <FiRefreshCw size={16} />
                Refresh
              </button>
              <Link
                to="/admin/banners/add"
                className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:from-orange-600 hover:to-orange-700 transition"
              >
                <FiPlus size={16} />
                Add Banner
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Media</th>
                    <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Title</th>
                    <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Status</th>
                    <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Order</th>
                    <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Created</th>
                    <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {banners.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-gray-500">
                        No banners found
                      </td>
                    </tr>
                  ) : (
                    banners.map((banner) => {
                      const mediaUrl = getMediaUrl(banner);
                      const isVideo = isMediaVideo(banner);
                      const hasValidMedia = hasMedia(banner);

                      return (
                        <tr key={banner._id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                          {/* Media Thumbnail */}
                          <td className="py-3 px-4">
                            <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                              {isVideo ? (
                                <div className="relative w-full h-full">
                                  <img
                                    src={mediaUrl}
                                    alt="Video thumbnail"
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src = 'https://placehold.co/50x50/fe7c1a/white?text=Video';
                                    }}
                                  />
                                  <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                                    <FiVideo className="w-5 h-5 text-white" />
                                  </div>
                                </div>
                              ) : (
                                <img
                                  src={mediaUrl}
                                  alt="Banner"
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = 'https://placehold.co/50x50/fe7c1a/white?text=No';
                                  }}
                                />
                              )}
                              {hasValidMedia && !isVideo && (
                                <div className="absolute bottom-0 right-0 bg-black/60 p-0.5 rounded-tl">
                                  <FiImage className="w-3 h-3 text-white" />
                                </div>
                              )}
                              {isVideo && (
                                <div className="absolute bottom-0 right-0 bg-black/60 p-0.5 rounded-tl">
                                  <FiVideo className="w-3 h-3 text-white" />
                                </div>
                              )}
                            </div>
                          </td>

                          {/* Title */}
                          <td className="py-3 px-4">
                            <span className="font-medium text-gray-800">
                              {banner.title || 'Untitled Banner'}
                            </span>
                            {banner.subtitle && (
                              <p className="text-xs text-gray-500 mt-1">{banner.subtitle}</p>
                            )}
                          </td>

                          {/* Status */}
                          <td className="py-3 px-4">
                            <button
                              onClick={() => handleToggleStatus(banner._id, banner.isActive ?? false)}
                              className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                banner.isActive
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-red-100 text-red-700'
                              }`}
                            >
                              {banner.isActive ? 'Active' : 'Inactive'}
                            </button>
                          </td>

                          {/* Order */}
                          <td className="py-3 px-4 text-gray-600 text-sm">
                            {banner.order ?? 0}
                          </td>

                          {/* Created Date */}
                          <td className="py-3 px-4 text-gray-600 text-sm">
                            {banner.createdAt
                              ? new Date(banner.createdAt).toLocaleDateString()
                              : 'N/A'}
                          </td>

                          {/* Actions */}
                          <td className="py-3 px-4">
                            <div className="flex gap-2">
                              <Link
                                to={`/admin/banners/edit/${banner._id}`}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                                title="Edit"
                              >
                                <FiEye size={16} />
                              </Link>
                              <button
                                onClick={() => handleToggleStatus(banner._id, banner.isActive ?? false)}
                                className={`p-2 rounded-lg transition ${
                                  banner.isActive
                                    ? 'text-yellow-600 hover:bg-yellow-50'
                                    : 'text-green-600 hover:bg-green-50'
                                }`}
                                title={banner.isActive ? 'Deactivate' : 'Activate'}
                              >
                                {banner.isActive ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                              </button>
                              <button
                                onClick={() => handleDelete(banner._id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                                title="Delete"
                              >
                                <FiTrash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BannersList;