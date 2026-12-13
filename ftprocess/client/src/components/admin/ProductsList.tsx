

// import React, { useState, useEffect } from 'react';
// import { Link } from 'react-router-dom';
// import Sidebar from '../../components/admin/Sidebar';
// import Header from '../../components/admin/Header';
// import { adminApi } from '../../api/adminApi';
// import type { Product } from '../../types';
// import { FiPlus, FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';
// import toast from 'react-hot-toast';
// import { BASE_URL } from '../../api/apiClient';

// const ProductsList: React.FC = () => {
//   const [products, setProducts] = useState<Product[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [searchTerm, setSearchTerm] = useState('');

//   useEffect(() => {
//     fetchProducts();
//   }, []);

//   const fetchProducts = async () => {
//     try {
//       const data = await adminApi.getProducts();
//       setProducts(data);
//     } catch (error) {
//       toast.error('Failed to fetch products');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleDelete = async (id: string, name: string) => {
//     if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
//       try {
//         await adminApi.deleteProduct(id);
//         toast.success('Product deleted successfully');
//         fetchProducts();
//       } catch (error) {
//         toast.error('Failed to delete product');
//       }
//     }
//   };

//   // Helper to get correct image URL
//   const getImageUrl = (imagePath: string): string => {
//     if (!imagePath) return 'https://via.placeholder.com/50x50?text=No+Image';
    
//     // If full URL
//     if (imagePath.startsWith('http')) return imagePath;
    
//     // If path starts with /uploads/ (absolute path)
//     if (imagePath.startsWith('/uploads/')) return `${BASE_URL}${imagePath}`;
    
//     // If path starts with uploads/ (relative path)
//     if (imagePath.startsWith('uploads/')) return `${BASE_URL}/${imagePath}`;
    
//     // Fallback: assume the image is in uploads folder
//     // Remove any leading slashes to avoid double slashes
//     const cleanPath = imagePath.replace(/^\/+/, '');
//     return `${BASE_URL}/uploads/${cleanPath}`;
//   };

//   const filteredProducts = products.filter(product =>
//     product.name.toLowerCase().includes(searchTerm.toLowerCase())
//   );

//   return (
//     <div className="flex">
//       <Sidebar />
//       <div className="flex-1 ml-64">
//         <Header />
//         <div className="p-6 bg-gray-50 min-h-screen">
//           <div className="flex justify-between items-center mb-6">
//             <div>
//               <h1 className="text-2xl font-bold text-gray-800">Products</h1>
//               <p className="text-gray-500 mt-1">Manage your product catalog</p>
//             </div>
//             <Link
//               to="/admin/products/add"
//               className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:from-orange-600 hover:to-orange-700 transition"
//             >
//               <FiPlus />
//               Add Product
//             </Link>
//           </div>

//           {/* Search Bar */}
//           <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
//             <div className="relative">
//               <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
//               <input
//                 type="text"
//                 placeholder="Search products..."
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
//               />
//             </div>
//           </div>

//           {/* Products Table */}
//           <div className="bg-white rounded-xl shadow-sm overflow-hidden">
//             <div className="overflow-x-auto">
//               <table className="w-full">
//                 <thead className="bg-gray-50 border-b border-gray-200">
//                   <tr>
//                     <th className="text-left py-3 px-4 text-gray-600">Image</th>
//                     <th className="text-left py-3 px-4 text-gray-600">Name</th>
//                     <th className="text-left py-3 px-4 text-gray-600">Category</th>
//                     <th className="text-left py-3 px-4 text-gray-600">Price</th>
//                     <th className="text-left py-3 px-4 text-gray-600">Stock</th>
//                     <th className="text-left py-3 px-4 text-gray-600">Status</th>
//                     <th className="text-left py-3 px-4 text-gray-600">Actions</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {loading ? (
//                     <tr>
//                       <td colSpan={7} className="text-center py-8">
//                         <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-500 mx-auto"></div>
//                       </td>
//                     </tr>
//                   ) : filteredProducts.length === 0 ? (
//                     <tr>
//                       <td colSpan={7} className="text-center py-8 text-gray-500">
//                         No products found
//                       </td>
//                     </tr>
//                   ) : (
//                     filteredProducts.map((product) => (
//                       <tr key={product._id} className="border-b border-gray-100 hover:bg-gray-50">
//                         {/* Product Image */}
//                         <td className="py-3 px-4">
//                           {product.images && product.images.length > 0 ? (
//                             <img
//                               src={getImageUrl(product.images[0])}
//                               alt={product.name}
//                               className="w-12 h-12 object-cover rounded-lg"
//                               onError={(e) => {
//                                 // If image fails to load, try an alternate path or fallback to placeholder
//                                 const target = e.target as HTMLImageElement;
//                                 const currentSrc = target.src;
                                
//                                 // If we haven't tried the fallback yet, and current src is not the placeholder
//                                 if (!currentSrc.includes('placeholder') && !target.hasAttribute('data-fallback')) {
//                                   target.setAttribute('data-fallback', 'true');
//                                   // Try a different URL format as fallback
//                                   const fallbackUrl = `${BASE_URL}/${product.images[0]}`;
//                                   if (currentSrc !== fallbackUrl) {
//                                     target.src = fallbackUrl;
//                                   } else {
//                                     target.src = 'https://via.placeholder.com/50x50?text=No+Image';
//                                   }
//                                 } else {
//                                   target.src = 'https://via.placeholder.com/50x50?text=No+Image';
//                                 }
//                               }}
//                             />
//                           ) : (
//                             <img
//                               src="https://via.placeholder.com/50x50?text=No+Image"
//                               alt="No image"
//                               className="w-12 h-12 object-cover rounded-lg"
//                             />
//                           )}
//                         </td>
                        
//                         {/* Product Name */}
//                         <td className="py-3 px-4 font-medium text-gray-800">
//                           {product.name}
//                         </td>
                        
//                         {/* Category */}
//                         <td className="py-3 px-4 text-gray-600">
//                           {typeof product.category === 'object' && product.category !== null
//                             ? product.category.name
//                             : product.category || 'Uncategorized'}
//                         </td>
                        
//                         {/* Price */}
//                         <td className="py-3 px-4 font-medium text-gray-800">
//                           ₹{product.price.toLocaleString('en-IN')}
//                         </td>
                        
//                         {/* Stock */}
//                         <td className="py-3 px-4">
//                           <span className={`px-2 py-1 rounded-full text-xs font-medium ${
//                             product.stock > 10 ? 'bg-green-100 text-green-700' :
//                             product.stock > 0 ? 'bg-yellow-100 text-yellow-700' :
//                             'bg-red-100 text-red-700'
//                           }`}>
//                             {product.stock} in stock
//                           </span>
//                         </td>
                        
//                         {/* Status */}
//                         <td className="py-3 px-4">
//                           <span className={`px-2 py-1 rounded-full text-xs font-medium ${
//                             product.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
//                           }`}>
//                             {product.isActive ? 'Active' : 'Inactive'}
//                           </span>
//                         </td>
                        
//                         {/* Actions */}
//                         <td className="py-3 px-4">
//                           <div className="flex gap-2">
//                             <Link
//                               to={`/admin/products/edit/${product._id}`}
//                               className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
//                               title="Edit Product"
//                             >
//                               <FiEdit2 />
//                             </Link>
//                             <button
//                               onClick={() => handleDelete(product._id, product.name)}
//                               className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
//                               title="Delete Product"
//                             >
//                               <FiTrash2 />
//                             </button>
//                           </div>
//                         </td>
//                       </tr>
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

// export default ProductsList;



















// import React, { useState, useEffect } from 'react';
// import { Link } from 'react-router-dom';
// import Sidebar from '../../components/admin/Sidebar';
// import Header from '../../components/admin/Header';
// import { adminApi } from '../../api/adminApi';
// import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiVideo, FiImage } from 'react-icons/fi';
// import toast from 'react-hot-toast';
// import { BASE_URL } from '../../api/apiClient';

// // ✅ Updated Product interface (if not defined globally)
// // If you have a global type, you can extend it.
// interface Product {
//   _id: string;
//   name: string;
//   price: number;
//   description: string;
//   category: string | { _id: string; name: string };
//   stock: number;
//   images: string[];
//   media?: {
//     type: 'image' | 'video';
//     url: string;
//     publicId?: string;
//     thumbnail?: string;
//   }[];
//   isActive: boolean;
// }

// const ProductsList: React.FC = () => {
//   const [products, setProducts] = useState<Product[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [searchTerm, setSearchTerm] = useState('');

//   useEffect(() => {
//     fetchProducts();
//   }, []);

//   const fetchProducts = async () => {
//     try {
//       const data = (await adminApi.getProducts()) as Product[];
//       setProducts(data);
//     } catch (error) {
//       toast.error('Failed to fetch products');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleDelete = async (id: string, name: string) => {
//     if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
//       try {
//         await adminApi.deleteProduct(id);
//         toast.success('Product deleted successfully');
//         fetchProducts();
//       } catch (error) {
//         toast.error('Failed to delete product');
//       }
//     }
//   };

//   // ✅ Get first media URL (image or video thumbnail)
//   const getFirstMediaUrl = (product: Product): string => {
//     // Check media array first
//     if (product.media && product.media.length > 0) {
//       const first = product.media[0];
//       if (first.type === 'video') {
//         return first.thumbnail || first.url; // use thumbnail if available
//       }
//       return first.url;
//     }
//     // Fallback to legacy images
//     if (product.images && product.images.length > 0) {
//       const img = product.images[0];
//       if (img.startsWith('http')) return img;
//       if (img.startsWith('/uploads/')) return `${BASE_URL}${img}`;
//       if (img.startsWith('uploads/')) return `${BASE_URL}/${img}`;
//       return `${BASE_URL}/uploads/${img}`;
//     }
//     return 'https://via.placeholder.com/50x50?text=No+Image';
//   };

//   // ✅ Check if first media is video
//   const isFirstMediaVideo = (product: Product): boolean => {
//     if (product.media && product.media.length > 0) {
//       return product.media[0].type === 'video';
//     }
//     return false;
//   };

//   // ✅ Get media type icon (returns JSX or null)
//   const getMediaTypeIcon = (product: Product): React.ReactNode => {
//     if (product.media && product.media.length > 0) {
//       return product.media[0].type === 'video' ? (
//         <FiVideo className="text-white" />
//       ) : (
//         <FiImage className="text-white" />
//       );
//     }
//     return null;
//   };

//   const filteredProducts = products.filter((product) =>
//     product.name.toLowerCase().includes(searchTerm.toLowerCase())
//   );

//   return (
//     <div className="flex">
//       <Sidebar />
//       <div className="flex-1 ml-64">
//         <Header />
//         <div className="p-6 bg-gray-50 min-h-screen">
//           <div className="flex justify-between items-center mb-6">
//             <div>
//               <h1 className="text-2xl font-bold text-gray-800">Products</h1>
//               <p className="text-gray-500 mt-1">Manage your product catalog</p>
//             </div>
//             <Link
//               to="/admin/products/add"
//               className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:from-orange-600 hover:to-orange-700 transition"
//             >
//               <FiPlus />
//               Add Product
//             </Link>
//           </div>

//           {/* Search Bar */}
//           <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
//             <div className="relative">
//               <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
//               <input
//                 type="text"
//                 placeholder="Search products..."
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
//               />
//             </div>
//           </div>

//           {/* Products Table */}
//           <div className="bg-white rounded-xl shadow-sm overflow-hidden">
//             <div className="overflow-x-auto">
//               <table className="w-full">
//                 <thead className="bg-gray-50 border-b border-gray-200">
//                   <tr>
//                     <th className="text-left py-3 px-4 text-gray-600">Media</th>
//                     <th className="text-left py-3 px-4 text-gray-600">Name</th>
//                     <th className="text-left py-3 px-4 text-gray-600">Category</th>
//                     <th className="text-left py-3 px-4 text-gray-600">Price</th>
//                     <th className="text-left py-3 px-4 text-gray-600">Stock</th>
//                     <th className="text-left py-3 px-4 text-gray-600">Status</th>
//                     <th className="text-left py-3 px-4 text-gray-600">Actions</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {loading ? (
//                     <tr>
//                       <td colSpan={7} className="text-center py-8">
//                         <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-500 mx-auto"></div>
//                       </td>
//                     </tr>
//                   ) : filteredProducts.length === 0 ? (
//                     <tr>
//                       <td colSpan={7} className="text-center py-8 text-gray-500">
//                         No products found
//                       </td>
//                     </tr>
//                   ) : (
//                     filteredProducts.map((product) => {
//                       const mediaUrl = getFirstMediaUrl(product);
//                       const isVideo = isFirstMediaVideo(product);
//                       const typeIcon = getMediaTypeIcon(product);

//                       return (
//                         <tr key={product._id} className="border-b border-gray-100 hover:bg-gray-50">
//                           {/* Media Thumbnail */}
//                           <td className="py-3 px-4">
//                             <div className="relative w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
//                               {isVideo ? (
//                                 <video
//                                   src={mediaUrl}
//                                   className="w-full h-full object-cover"
//                                   muted
//                                   poster={
//                                     product.media?.[0]?.thumbnail || mediaUrl
//                                   }
//                                 />
//                               ) : (
//                                 <img
//                                   src={mediaUrl}
//                                   alt={product.name}
//                                   className="w-full h-full object-cover"
//                                   onError={(e) => {
//                                     (e.target as HTMLImageElement).src =
//                                       'https://via.placeholder.com/50x50?text=No+Image';
//                                   }}
//                                 />
//                               )}
//                               {typeIcon && (
//                                 <div className="absolute bottom-1 right-1 bg-black/60 p-0.5 rounded-full">
//                                   {typeIcon}
//                                 </div>
//                               )}
//                             </div>
//                           </td>

//                           {/* Product Name */}
//                           <td className="py-3 px-4 font-medium text-gray-800">
//                             {product.name}
//                           </td>

//                           {/* Category */}
//                           <td className="py-3 px-4 text-gray-600">
//                             {typeof product.category === 'object' &&
//                             product.category !== null
//                               ? product.category.name
//                               : product.category || 'Uncategorized'}
//                           </td>

//                           {/* Price */}
//                           <td className="py-3 px-4 font-medium text-gray-800">
//                             ₹{product.price.toLocaleString('en-IN')}
//                           </td>

//                           {/* Stock */}
//                           <td className="py-3 px-4">
//                             <span
//                               className={`px-2 py-1 rounded-full text-xs font-medium ${
//                                 product.stock > 10
//                                   ? 'bg-green-100 text-green-700'
//                                   : product.stock > 0
//                                   ? 'bg-yellow-100 text-yellow-700'
//                                   : 'bg-red-100 text-red-700'
//                               }`}
//                             >
//                               {product.stock} in stock
//                             </span>
//                           </td>

//                           {/* Status */}
//                           <td className="py-3 px-4">
//                             <span
//                               className={`px-2 py-1 rounded-full text-xs font-medium ${
//                                 product.isActive
//                                   ? 'bg-green-100 text-green-700'
//                                   : 'bg-red-100 text-red-700'
//                               }`}
//                             >
//                               {product.isActive ? 'Active' : 'Inactive'}
//                             </span>
//                           </td>

//                           {/* Actions */}
//                           <td className="py-3 px-4">
//                             <div className="flex gap-2">
//                               <Link
//                                 to={`/admin/products/edit/${product._id}`}
//                                 className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
//                                 title="Edit Product"
//                               >
//                                 <FiEdit2 />
//                               </Link>
//                               <button
//                                 onClick={() =>
//                                   handleDelete(product._id, product.name)
//                                 }
//                                 className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
//                                 title="Delete Product"
//                               >
//                                 <FiTrash2 />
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

// export default ProductsList;










import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/admin/Sidebar';
import Header from '../../components/admin/Header';
import { adminApi } from '../../api/adminApi';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiVideo, FiImage } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { BASE_URL } from '../../api/apiClient';

// ✅ Product interface - sellingPrice और mrp optional रखें (पुराने डेटा के लिए)
interface Product {
  _id: string;
  name: string;
  price?: number;           // पुराने डेटा के लिए
  sellingPrice?: number;    // नया
  mrp?: number;             // नया
  description: string;
  category: string | { _id: string; name: string };
  subcategory?: string;
  stock: number;
  images: string[];
  media?: {
    type: 'image' | 'video';
    url: string;
    publicId?: string;
    thumbnail?: string;
  }[];
  isActive: boolean;
}

const ProductsList: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const data = (await adminApi.getProducts()) as Product[];
      setProducts(data);
    } catch (error) {
      toast.error('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      try {
        await adminApi.deleteProduct(id);
        toast.success('Product deleted successfully');
        fetchProducts();
      } catch (error) {
        toast.error('Failed to delete product');
      }
    }
  };

  // ✅ सेफ फंक्शन - प्रोडक्ट की कीमत निकालने के लिए
  const getSellingPrice = (product: Product): number => {
    return product.sellingPrice ?? product.price ?? 0;
  };

  const getMrp = (product: Product): number => {
    return product.mrp ?? product.price ?? 0;
  };

  const getFirstMediaUrl = (product: Product): string => {
    if (product.media && product.media.length > 0) {
      const first = product.media[0];
      if (first.type === 'video') {
        return first.thumbnail || first.url;
      }
      return first.url;
    }
    if (product.images && product.images.length > 0) {
      const img = product.images[0];
      if (img.startsWith('http')) return img;
      if (img.startsWith('/uploads/')) return `${BASE_URL}${img}`;
      if (img.startsWith('uploads/')) return `${BASE_URL}/${img}`;
      return `${BASE_URL}/uploads/${img}`;
    }
    return 'https://via.placeholder.com/50x50?text=No+Image';
  };

  const isFirstMediaVideo = (product: Product): boolean => {
    if (product.media && product.media.length > 0) {
      return product.media[0].type === 'video';
    }
    return false;
  };

  const getMediaTypeIcon = (product: Product): React.ReactNode => {
    if (product.media && product.media.length > 0) {
      return product.media[0].type === 'video' ? (
        <FiVideo className="text-white" />
      ) : (
        <FiImage className="text-white" />
      );
    }
    return null;
  };

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Header />
        <div className="p-6 bg-gray-50 min-h-screen">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Products</h1>
              <p className="text-gray-500 mt-1">Manage your product catalog</p>
            </div>
            <Link
              to="/admin/products/add"
              className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:from-orange-600 hover:to-orange-700 transition"
            >
              <FiPlus />
              Add Product
            </Link>
          </div>

          {/* Search Bar */}
          <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          {/* Products Table */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left py-3 px-4 text-gray-600">Media</th>
                    <th className="text-left py-3 px-4 text-gray-600">Name</th>
                    <th className="text-left py-3 px-4 text-gray-600">Category</th>
                    <th className="text-left py-3 px-4 text-gray-600">Subcategory</th>
                    <th className="text-left py-3 px-4 text-gray-600">Selling Price</th>
                    <th className="text-left py-3 px-4 text-gray-600">MRP</th>
                    <th className="text-left py-3 px-4 text-gray-600">Stock</th>
                    <th className="text-left py-3 px-4 text-gray-600">Status</th>
                    <th className="text-left py-3 px-4 text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={9} className="text-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-500 mx-auto"></div>
                      </td>
                    </tr>
                  ) : filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="text-center py-8 text-gray-500">
                        No products found
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((product) => {
                      const mediaUrl = getFirstMediaUrl(product);
                      const isVideo = isFirstMediaVideo(product);
                      const typeIcon = getMediaTypeIcon(product);
                      const sellingPrice = getSellingPrice(product);
                      const mrp = getMrp(product);

                      return (
                        <tr key={product._id} className="border-b border-gray-100 hover:bg-gray-50">
                          {/* Media Thumbnail */}
                          <td className="py-3 px-4">
                            <div className="relative w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                              {isVideo ? (
                                <video
                                  src={mediaUrl}
                                  className="w-full h-full object-cover"
                                  muted
                                  poster={product.media?.[0]?.thumbnail || mediaUrl}
                                />
                              ) : (
                                <img
                                  src={mediaUrl}
                                  alt={product.name}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src =
                                      'https://via.placeholder.com/50x50?text=No+Image';
                                  }}
                                />
                              )}
                              {typeIcon && (
                                <div className="absolute bottom-1 right-1 bg-black/60 p-0.5 rounded-full">
                                  {typeIcon}
                                </div>
                              )}
                            </div>
                          </td>

                          {/* Name */}
                          <td className="py-3 px-4 font-medium text-gray-800">
                            {product.name}
                          </td>

                          {/* Category */}
                          <td className="py-3 px-4 text-gray-600">
                            {typeof product.category === 'object' && product.category !== null
                              ? product.category.name
                              : product.category || 'Uncategorized'}
                          </td>

                          {/* Subcategory */}
                          <td className="py-3 px-4 text-gray-600">
                            {product.subcategory || '-'}
                          </td>

                          {/* ✅ Selling Price - सेफ हैंडलिंग */}
                          <td className="py-3 px-4 font-medium text-green-600">
                            ₹{sellingPrice.toLocaleString('en-IN')}
                          </td>

                          {/* ✅ MRP - सेफ हैंडलिंग */}
                          <td className="py-3 px-4 text-gray-500">
                            <span className="line-through">
                              ₹{mrp.toLocaleString('en-IN')}
                            </span>
                            {mrp > sellingPrice && (
                              <span className="ml-2 text-xs text-green-600 font-semibold">
                                {Math.round(((mrp - sellingPrice) / mrp) * 100)}% off
                              </span>
                            )}
                          </td>

                          {/* Stock */}
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                product.stock > 10
                                  ? 'bg-green-100 text-green-700'
                                  : product.stock > 0
                                  ? 'bg-yellow-100 text-yellow-700'
                                  : 'bg-red-100 text-red-700'
                              }`}
                            >
                              {product.stock} in stock
                            </span>
                          </td>

                          {/* Status */}
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                product.isActive
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-red-100 text-red-700'
                              }`}
                            >
                              {product.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="py-3 px-4">
                            <div className="flex gap-2">
                              <Link
                                to={`/admin/products/edit/${product._id}`}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                                title="Edit Product"
                              >
                                <FiEdit2 />
                              </Link>
                              <button
                                onClick={() => handleDelete(product._id, product.name)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                                title="Delete Product"
                              >
                                <FiTrash2 />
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

export default ProductsList;