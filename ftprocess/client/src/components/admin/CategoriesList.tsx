
// import React, { useState, useEffect } from 'react';
// import { Link } from 'react-router-dom';
// import Sidebar from '../../components/admin/Sidebar';
// import Header from '../../components/admin/Header';
// import { adminApi } from '../../api/adminApi';
// import type { Category } from '../../types';
// import { FiPlus, FiEdit2, FiTrash2, FiRefreshCw, FiSearch } from 'react-icons/fi';
// import toast from 'react-hot-toast';

// const CategoriesList: React.FC = () => {
//   const [categories, setCategories] = useState<Category[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [searchTerm, setSearchTerm] = useState('');

//   useEffect(() => {
//     fetchCategories();
//   }, []);

//   const fetchCategories = async () => {
//     try {
//       setLoading(true);
//       const data = await adminApi.getCategories();
//       setCategories(data);
//     } catch (error) {
//       toast.error('Failed to fetch categories');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleDelete = async (id: string, name: string) => {
//     if (window.confirm(`Are you sure you want to delete category "${name}"?`)) {
//       try {
//         await adminApi.deleteCategory(id);
//         toast.success('Category deleted successfully');
//         fetchCategories();
//       } catch (error: any) {
//         toast.error(error.response?.data?.message || 'Failed to delete category');
//       }
//     }
//   };

//   const handleToggleStatus = async (id: string, currentStatus: boolean) => {
//     try {
//       await adminApi.updateCategory(id, { isActive: !currentStatus });
//       toast.success(`Category ${!currentStatus ? 'activated' : 'deactivated'}`);
//       fetchCategories();
//     } catch (error) {
//       toast.error('Failed to update status');
//     }
//   };

//   const filteredCategories = categories.filter(cat =>
//     cat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     cat.slug.toLowerCase().includes(searchTerm.toLowerCase())
//   );

//   return (
//     <div className="flex h-screen bg-gray-100">
//       <Sidebar />
//       <div className="flex-1 overflow-y-auto">
//         <Header />
//         <div className="p-6">
//           <div className="w-full flex justify-end">
//             <div className="w-full max-w-6xl mr-4">
//               <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
//                 <div>
//                   <h1 className="text-2xl font-bold text-gray-800">Categories</h1>
//                   <p className="text-gray-500 mt-1">Manage product categories and subcategories</p>
//                 </div>
//                 <div className="flex gap-3">
//                   <button
//                     onClick={fetchCategories}
//                     className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-200 transition"
//                   >
//                     <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
//                     Refresh
//                   </button>
//                   <Link
//                     to="/admin/categories/add"
//                     className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:from-orange-600 hover:to-orange-700 transition"
//                   >
//                     <FiPlus /> Add Category
//                   </Link>
//                 </div>
//               </div>

//               <div className="mb-6 flex justify-end">
//                 <div className="relative w-full max-w-md">
//                   <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
//                   <input
//                     type="text"
//                     placeholder="Search by Category Name or Slug..."
//                     value={searchTerm}
//                     onChange={(e) => setSearchTerm(e.target.value)}
//                     className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
//                   />
//                 </div>
//               </div>

//               <div className="bg-white rounded-xl shadow-sm overflow-hidden">
//                 <div className="overflow-x-auto">
//                   <table className="w-full">
//                     <thead className="bg-gray-50 border-b border-gray-200">
//                       <tr>
//                         <th className="text-center py-3 px-4 text-gray-600 font-semibold">Name</th>
//                         <th className="text-center py-3 px-4 text-gray-600 font-semibold">Slug</th>
//                         <th className="text-center py-3 px-4 text-gray-600 font-semibold">Subcategories</th>
//                         <th className="text-center py-3 px-4 text-gray-600 font-semibold">Status</th>
//                         <th className="text-center py-3 px-4 text-gray-600 font-semibold">Created</th>
//                         <th className="text-center py-3 px-4 text-gray-600 font-semibold">Actions</th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {loading ? (
//                         <tr>
//                           <td colSpan={6} className="text-center py-8">
//                             <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-500 mx-auto"></div>
//                             <p className="mt-2 text-gray-500">Loading categories...</p>
//                           </td>
//                         </tr>
//                       ) : filteredCategories.length === 0 ? (
//                         <tr>
//                           <td colSpan={6} className="text-center py-8 text-gray-500">
//                             {searchTerm ? (
//                               <>
//                                 <p>No categories found matching "{searchTerm}"</p>
//                                 <button
//                                   onClick={() => setSearchTerm('')}
//                                   className="text-orange-600 hover:text-orange-700 font-medium"
//                                 >
//                                   Clear search →
//                                 </button>
//                               </>
//                             ) : (
//                               <>
//                                 <p>No categories found</p>
//                                 <Link
//                                   to="/admin/categories/add"
//                                   className="text-orange-600 hover:text-orange-700 font-medium"
//                                 >
//                                   Create your first category →
//                                 </Link>
//                               </>
//                             )}
//                           </td>
//                         </tr>
//                       ) : (
//                         filteredCategories.map((category) => (
//                           <tr key={category._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
//                             <td className="text-center py-3 px-4 font-medium text-gray-800">{category.name}</td>
//                             <td className="text-center py-3 px-4 text-gray-600">{category.slug}</td>
//                             <td className="text-center py-3 px-4 text-gray-600">
//                               {category.subcategories && category.subcategories.length > 0 ? (
//                                 <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs">
//                                   {category.subcategories.length}
//                                 </span>
//                               ) : (
//                                 <span className="text-gray-400 text-xs">None</span>
//                               )}
//                             </td>
//                             <td className="text-center py-3 px-4">
//                               <button
//                                 onClick={() => handleToggleStatus(category._id, category.isActive)}
//                                 className={`px-2 py-1 rounded-full text-xs font-medium ${
//                                   category.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
//                                 }`}
//                               >
//                                 {category.isActive ? 'Active' : 'Inactive'}
//                               </button>
//                             </td>
//                             <td className="text-center py-3 px-4 text-gray-600">
//                               {new Date(category.createdAt).toLocaleDateString()}
//                             </td>
//                             <td className="text-center py-3 px-4">
//                               <div className="flex gap-2 justify-center">
//                                 <Link
//                                   to={`/admin/categories/edit/${category._id}`}
//                                   className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
//                                 >
//                                   <FiEdit2 className="w-4 h-4" />
//                                 </Link>
//                                 <button
//                                   onClick={() => handleDelete(category._id, category.name)}
//                                   className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
//                                 >
//                                   <FiTrash2 className="w-4 h-4" />
//                                 </button>
//                               </div>
//                             </td>
//                           </tr>
//                         ))
//                       )}
//                     </tbody>
//                   </table>
//                 </div>
//                 {!loading && filteredCategories.length > 0 && (
//                   <div className="bg-gray-50 border-t border-gray-200 px-6 py-3">
//                     <p className="text-sm text-gray-600 text-center">
//                       Showing {filteredCategories.length} of {categories.length} categories
//                     </p>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default CategoriesList;




















import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import Sidebar from '../../components/admin/Sidebar';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiToggleLeft, FiToggleRight, FiSearch } from 'react-icons/fi';

interface Category {
  _id: string;
  name: string;
  slug: string;
  image?: string;
  description?: string;
  isActive: boolean;
  subcategories?: { name: string; slug: string; isActive: boolean }[];
  createdAt?: string;
  updatedAt?: string;
}

const CategoriesList: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getCategories();
      setCategories(Array.isArray(data) ? data : []);
    } catch (error: any) {
      console.error('Fetch categories error:', error);
      toast.error(error?.message || 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (id: string) => {
    try {
      const category = categories.find(c => c._id === id);
      if (!category) return;
      await adminApi.updateCategory(id, { isActive: !category.isActive });
      toast.success('Category status updated');
      fetchCategories();
    } catch (error: any) {
      toast.error(error?.message || 'Failed to update status');
    }
  };

  const deleteCategory = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category?')) return;
    try {
      await adminApi.deleteCategory(id);
      toast.success('Category deleted');
      fetchCategories();
    } catch (error: any) {
      toast.error(error?.message || 'Failed to delete');
    }
  };

  const filtered = categories.filter((cat) => {
    const matchSearch = cat.name.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' 
      ? true 
      : filter === 'active' 
      ? cat.isActive 
      : !cat.isActive;
    return matchSearch && matchFilter;
  });

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 ml-64 p-6 flex items-center justify-center">
          <div className="text-gray-500">Loading categories...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 ml-64 p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">📂 Categories</h1>
          <Link
            to="/admin/categories/add"
            className="bg-orange-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-orange-600 transition"
          >
            <FiPlus /> Add Category
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-4 mb-6 flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px] relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search categories..."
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
                <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Name</th>
                <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Slug</th>
                <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Subcategories</th>
                <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Created At</th>
                <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Status</th>
                <th className="text-left py-3 px-4 text-gray-600 text-sm font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-gray-500">No categories found</td>
                </tr>
              ) : (
                filtered.map((category) => (
                  <tr key={category._id} className="border-b hover:bg-gray-50 transition">
                    <td className="py-3 px-4 font-medium text-gray-800">{category.name}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{category.slug}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {category.subcategories?.length || 0}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {/* ✅ Safe date formatting */}
                      {category.createdAt 
                        ? new Date(category.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })
                        : 'N/A'
                      }
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          category.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {category.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => toggleStatus(category._id)}
                          className="text-gray-600 hover:text-orange-500 transition"
                          title="Toggle Status"
                        >
                          {category.isActive ? <FiToggleRight className="w-5 h-5" /> : <FiToggleLeft className="w-5 h-5" />}
                        </button>
                        <Link
                          to={`/admin/categories/edit/${category._id}`}
                          className="text-blue-600 hover:text-blue-800 transition"
                          title="Edit"
                        >
                          <FiEdit2 className="w-5 h-5" />
                        </Link>
                        <button
                          onClick={() => deleteCategory(category._id)}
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
};

export default CategoriesList;
