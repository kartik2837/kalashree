// import React, { useState, useEffect } from 'react';
// import { useNavigate, useParams } from 'react-router-dom';
// import Sidebar from '../../components/admin/Sidebar';
// import Header from '../../components/admin/Header';
// import { adminApi } from '../../api/adminApi';
// // import type { Category } from '../../types';
// import { FiUpload } from 'react-icons/fi';
// import toast from 'react-hot-toast';

// const EditCategory: React.FC = () => {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const [loading, setLoading] = useState(false);
//   const [fetching, setFetching] = useState(true);
//   const [name, setName] = useState('');
//   const [existingImage, setExistingImage] = useState('');
//   const [newImage, setNewImage] = useState<File | null>(null);
//   const [preview, setPreview] = useState('');

//   useEffect(() => {
//     fetchCategory();
//   }, [id]);

//   const fetchCategory = async () => {
//     try {
//       const categories = await adminApi.getCategories();
//       const category = categories.find(c => c._id === id);
//       if (category) {
//         setName(category.name);
//         setExistingImage(category.image);
//       }
//     } catch (error) {
//       toast.error('Failed to fetch category');
//       navigate('/admin/categories');
//     } finally {
//       setFetching(false);
//     }
//   };

//   const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (file) {
//       setNewImage(file);
//       setPreview(URL.createObjectURL(file));
//     }
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);
    
//     const formData = new FormData();
//     formData.append('name', name);
//     if (newImage) {
//       formData.append('image', newImage);
//     }

//     try {
//       await adminApi.updateCategory(id!, formData);
//       toast.success('Category updated successfully');
//       navigate('/admin/categories');
//     } catch (error) {
//       toast.error('Failed to update category');
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (fetching) {
//     return (
//       <div className="flex">
//         <Sidebar />
//         <div className="flex-1 ml-64">
//           <Header />
//           <div className="p-6 flex justify-center items-center h-96">
//             <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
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
//           <div className="mb-6">
//             <h1 className="text-2xl font-bold text-gray-800">Edit Category</h1>
//             <p className="text-gray-500 mt-1">Update category information</p>
//           </div>

//           <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 max-w-2xl">
//             <div className="space-y-6">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">Category Name *</label>
//                 <input
//                   type="text"
//                   required
//                   value={name}
//                   onChange={(e) => setName(e.target.value)}
//                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">Category Image</label>
                
//                 {existingImage && !newImage && (
//                   <div className="mb-4">
//                     <p className="text-sm text-gray-600 mb-2">Current Image:</p>
//                     <img src={existingImage} alt="Category" className="w-32 h-32 object-cover rounded-lg" />
//                   </div>
//                 )}

//                 <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
//                   <input
//                     type="file"
//                     accept="image/*"
//                     onChange={handleImageChange}
//                     className="hidden"
//                     id="imageUpload"
//                   />
//                   <label
//                     htmlFor="imageUpload"
//                     className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
//                   >
//                     <FiUpload />
//                     {newImage ? 'Change Image' : 'Upload New Image'}
//                   </label>
//                   {preview && (
//                     <div className="mt-4">
//                       <img src={preview} alt="Preview" className="w-32 h-32 object-cover rounded-lg mx-auto" />
//                     </div>
//                   )}
//                 </div>
//               </div>

//               <div className="flex gap-3 pt-4">
//                 <button
//                   type="submit"
//                   disabled={loading}
//                   className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-6 py-2 rounded-lg font-semibold hover:from-orange-600 hover:to-orange-700 transition disabled:opacity-50"
//                 >
//                   {loading ? 'Updating...' : 'Update Category'}
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => navigate('/admin/categories')}
//                   className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
//                 >
//                   Cancel
//                 </button>
//               </div>
//             </div>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default EditCategory;







import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Sidebar from '../../components/admin/Sidebar';
import Header from '../../components/admin/Header';
import { adminApi } from '../../api/adminApi';
import { FiPlus, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';

const EditCategory: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [name, setName] = useState('');
  const [subcategories, setSubcategories] = useState<{ name: string }[]>([]);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    fetchCategory();
  }, [id]);

  const fetchCategory = async () => {
    try {
      const categories = await adminApi.getCategories();
      const category = categories.find(c => c._id === id);
      if (category) {
        setName(category.name);
        setIsActive(category.isActive);
        if (category.subcategories && Array.isArray(category.subcategories)) {
          setSubcategories(category.subcategories.map((sub: any) => ({ name: sub.name })));
        } else {
          setSubcategories([{ name: '' }]);
        }
      }
    } catch (error) {
      toast.error('Failed to fetch category');
      navigate('/admin/categories');
    } finally {
      setFetching(false);
    }
  };

  const addSubcategory = () => {
    setSubcategories([...subcategories, { name: '' }]);
  };

  const removeSubcategory = (index: number) => {
    setSubcategories(subcategories.filter((_, i) => i !== index));
  };

  const updateSubcategory = (index: number, value: string) => {
    const updated = [...subcategories];
    updated[index].name = value;
    setSubcategories(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Category name is required');
      return;
    }

    setLoading(true);

    const subArray = subcategories.filter(s => s.name.trim() !== '');
    try {
      await adminApi.updateCategory(id!, {
        name: name.trim(),
        subcategories: subArray,
        isActive: isActive,
      });
      toast.success('Category updated successfully');
      navigate('/admin/categories');
    } catch (error) {
      toast.error('Failed to update category');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex">
        <Sidebar />
        <div className="flex-1 ml-64">
          <Header />
          <div className="p-6 flex justify-center items-center h-96">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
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
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Edit Category</h1>
            <p className="text-gray-500 mt-1">Update category and subcategories</p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 max-w-2xl">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subcategories</label>
                {subcategories.map((sub, index) => (
                  <div key={index} className="flex items-center gap-2 mb-2">
                    <input
                      type="text"
                      value={sub.name}
                      onChange={(e) => updateSubcategory(index, e.target.value)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                      placeholder="Subcategory name"
                    />
                    <button
                      type="button"
                      onClick={() => removeSubcategory(index)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                    >
                      <FiX className="w-5 h-5" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addSubcategory}
                  className="inline-flex items-center gap-1 text-sm text-orange-600 hover:text-orange-700 font-medium"
                >
                  <FiPlus /> Add Subcategory
                </button>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  value={isActive ? 'active' : 'inactive'}
                  onChange={(e) => setIsActive(e.target.value === 'active')}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-6 py-2 rounded-lg font-semibold hover:from-orange-600 hover:to-orange-700 transition disabled:opacity-50"
                >
                  {loading ? 'Updating...' : 'Update Category'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/admin/categories')}
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditCategory;