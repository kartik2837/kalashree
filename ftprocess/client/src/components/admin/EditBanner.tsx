// import React, { useState, useEffect } from 'react';
// import { useNavigate, useParams } from 'react-router-dom';
// import Sidebar from '../../components/admin/Sidebar';
// import Header from '../../components/admin/Header';
// import { adminApi } from '../../api/adminApi';
// import type { Category } from '../../types';
// import type { Banner as _Banner } from '../../types';
// import { FiUpload } from 'react-icons/fi';
// import toast from 'react-hot-toast';

// const EditBanner: React.FC = () => {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const [loading, setLoading] = useState(false);
//   const [fetching, setFetching] = useState(true);
//   const [categories, setCategories] = useState<Category[]>([]);
//   const [formData, setFormData] = useState({
//     title: '',
//     category: '',
//     link: '',
//     order: '0',
//     startDate: '',
//     endDate: '',
//     isActive: true,
//   });
//   const [existingImage, setExistingImage] = useState('');
//   const [newImage, setNewImage] = useState<File | null>(null);
//   const [preview, setPreview] = useState('');

//   useEffect(() => {
//     fetchData();
//   }, [id]);

//   const fetchData = async () => {
//     try {
//       const [categoriesData, bannersData] = await Promise.all([
//         adminApi.getCategories(),
//         adminApi.getBanners(),
//       ]);
//       const banner = bannersData.find(b => b._id === id);
      
//       if (banner) {
//         setFormData({
//           title: banner.title,
//           category: typeof banner.category === 'object' ? banner.category._id : banner.category,
//           link: banner.link,
//           order: banner.order.toString(),
//           startDate: banner.startDate.split('T')[0],
//           endDate: banner.endDate.split('T')[0],
//           isActive: banner.isActive,
//         });
//         setExistingImage(banner.image);
//       }
      
//       setCategories(categoriesData.filter(c => c.isActive));
//     } catch (error) {
//       toast.error('Failed to fetch banner data');
//       navigate('/admin/banners');
//     } finally {
//       setFetching(false);
//     }
//   };

//   const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
//     const value = e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value;
//     setFormData({ ...formData, [e.target.name]: value });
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
    
//     const submitFormData = new FormData();
//     submitFormData.append('title', formData.title);
//     submitFormData.append('category', formData.category);
//     submitFormData.append('link', formData.link);
//     submitFormData.append('order', formData.order);
//     submitFormData.append('startDate', formData.startDate);
//     submitFormData.append('endDate', formData.endDate);
//     submitFormData.append('isActive', String(formData.isActive));
    
//     if (newImage) {
//       submitFormData.append('image', newImage);
//     }

//     try {
//       await adminApi.updateBanner(id!, submitFormData);
//       toast.success('Banner updated successfully');
//       navigate('/admin/banners');
//     } catch (error) {
//       toast.error('Failed to update banner');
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
//             <h1 className="text-2xl font-bold text-gray-800">Edit Banner</h1>
//             <p className="text-gray-500 mt-1">Update banner information</p>
//           </div>

//           <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 max-w-2xl">
//             <div className="space-y-6">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">Banner Title *</label>
//                 <input
//                   type="text"
//                   name="title"
//                   required
//                   value={formData.title}
//                   onChange={handleChange}
//                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
//                 <select
//                   name="category"
//                   required
//                   value={formData.category}
//                   onChange={handleChange}
//                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
//                 >
//                   <option value="">Select category</option>
//                   {categories.map(category => (
//                     <option key={category._id} value={category._id}>{category.name}</option>
//                   ))}
//                 </select>
//               </div>

//               <div className="grid grid-cols-2 gap-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">Display Order</label>
//                   <input
//                     type="number"
//                     name="order"
//                     value={formData.order}
//                     onChange={handleChange}
//                     className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
//                   />
//                 </div>
//               </div>

//               <div className="grid grid-cols-2 gap-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">Start Date *</label>
//                   <input
//                     type="date"
//                     name="startDate"
//                     required
//                     value={formData.startDate}
//                     onChange={handleChange}
//                     className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">End Date *</label>
//                   <input
//                     type="date"
//                     name="endDate"
//                     required
//                     value={formData.endDate}
//                     onChange={handleChange}
//                     className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
//                   />
//                 </div>
//               </div>

//               <div>
//                 <label className="flex items-center gap-2">
//                   <input
//                     type="checkbox"
//                     name="isActive"
//                     checked={formData.isActive}
//                     onChange={handleChange}
//                     className="w-4 h-4 text-orange-500 rounded"
//                   />
//                   <span className="text-sm font-medium text-gray-700">Banner Active</span>
//                 </label>
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">Banner Image</label>
                
//                 {existingImage && !newImage && (
//                   <div className="mb-4">
//                     <p className="text-sm text-gray-600 mb-2">Current Image:</p>
//                     <img src={existingImage} alt="Banner" className="w-full max-h-48 object-cover rounded-lg" />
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
//                       <img src={preview} alt="Preview" className="w-full max-h-48 object-cover rounded-lg" />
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
//                   {loading ? 'Updating...' : 'Update Banner'}
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => navigate('/admin/banners')}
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

// export default EditBanner;









import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Sidebar from '../../components/admin/Sidebar';
import Header from '../../components/admin/Header';
import { adminApi } from '../../api/adminApi';
import type { Category } from '../../types';
import { FiUpload, FiX, FiVideo, FiImage } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { BASE_URL } from '../../api/apiClient';

interface Banner {
  _id: string;
  title?: string;
  subtitle?: string;
  buttonText?: string;
  buttonLink?: string;
  category?: string | { _id: string; name: string };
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

const EditBanner: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    buttonText: 'Shop Now',
    buttonLink: '/products',
    category: '',
    order: 0,
    isActive: true,
  });

  const [existingMedia, setExistingMedia] = useState<{ type: 'image' | 'video'; url: string; thumbnail?: string } | null>(null);
  const [newMediaFile, setNewMediaFile] = useState<File | null>(null);
  const [newMediaPreview, setNewMediaPreview] = useState<string>('');
  const [newMediaType, setNewMediaType] = useState<'image' | 'video' | null>(null);

  useEffect(() => {
    if (id) {
      fetchData();
    } else {
      navigate('/admin/banners');
    }
    return () => {
      if (newMediaPreview) URL.revokeObjectURL(newMediaPreview);
    };
  }, [id]);

  const fetchData = async () => {
    try {
      const [categoriesData, bannersData] = await Promise.all([
        adminApi.getCategories(),
        adminApi.getBanners(),
      ]);

      const banners = Array.isArray(bannersData) ? bannersData : [];
      const banner = banners.find((b: Banner) => b._id === id);

      if (!banner) {
        toast.error('Banner not found');
        navigate('/admin/banners');
        return;
      }

      setFormData({
        title: banner.title || '',
        subtitle: banner.subtitle || '',
        buttonText: banner.buttonText || 'Shop Now',
        buttonLink: banner.buttonLink || '/products',
        category: typeof banner.category === 'object' ? banner.category._id : (banner.category || ''),
        order: banner.order || 0,
        isActive: banner.isActive ?? true,
      });

      if (banner.media) {
        setExistingMedia(banner.media);
      } else if (banner.image) {
        let imageUrl = banner.image;
        if (!imageUrl.startsWith('http')) {
          if (imageUrl.startsWith('/uploads/')) {
            imageUrl = `${BASE_URL}${imageUrl}`;
          } else if (imageUrl.startsWith('uploads/')) {
            imageUrl = `${BASE_URL}/${imageUrl}`;
          } else {
            imageUrl = `${BASE_URL}/uploads/${imageUrl}`;
          }
        }
        setExistingMedia({ type: 'image', url: imageUrl });
      } else {
        setExistingMedia(null);
      }

      const cats = Array.isArray(categoriesData) ? categoriesData : [];
      setCategories(cats.filter((c) => c.isActive));
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error('Failed to fetch banner data');
      navigate('/admin/banners');
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData({ ...formData, [name]: checked });
    } else {
      setFormData({ ...formData, [name]: e.target.value });
    }
  };

  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isVideo = file.type.startsWith('video/');
    const maxSize = isVideo ? 50 * 1024 * 1024 : 5 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error(`File size should be less than ${isVideo ? '50MB' : '5MB'}`);
      return;
    }

    const allowedImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    const allowedVideoTypes = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo'];
    if (!allowedImageTypes.includes(file.type) && !allowedVideoTypes.includes(file.type)) {
      toast.error('Only images and videos are allowed');
      return;
    }

    if (newMediaPreview) URL.revokeObjectURL(newMediaPreview);

    setNewMediaFile(file);
    setNewMediaType(isVideo ? 'video' : 'image');
    setNewMediaPreview(URL.createObjectURL(file));
  };

  const clearNewMedia = () => {
    if (newMediaPreview) URL.revokeObjectURL(newMediaPreview);
    setNewMediaFile(null);
    setNewMediaPreview('');
    setNewMediaType(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error('Please enter banner title');
      return;
    }

    setLoading(true);

    const submitFormData = new FormData();
    submitFormData.append('title', formData.title.trim());
    submitFormData.append('subtitle', formData.subtitle);
    submitFormData.append('buttonText', formData.buttonText);
    submitFormData.append('buttonLink', formData.buttonLink);
    submitFormData.append('category', formData.category);
    submitFormData.append('order', String(formData.order));
    submitFormData.append('isActive', String(formData.isActive));

    if (newMediaFile) {
      submitFormData.append('media', newMediaFile);
    }

    try {
      await adminApi.updateBanner(id!, submitFormData);
      toast.success('Banner updated successfully');
      navigate('/admin/banners');
    } catch (error: any) {
      console.error('Update error:', error);
      toast.error(error.response?.data?.message || 'Failed to update banner');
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
            <h1 className="text-2xl font-bold text-gray-800">Edit Banner</h1>
            <p className="text-gray-500 mt-1">Update banner information</p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 max-w-2xl">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
                <input
                  type="text"
                  name="title"
                  required
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="Enter banner title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subtitle (Optional)</label>
                <input
                  type="text"
                  name="subtitle"
                  value={formData.subtitle}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="Enter subtitle"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Button Text (Optional)</label>
                  <input
                    type="text"
                    name="buttonText"
                    value={formData.buttonText}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Button Link (Optional)</label>
                  <input
                    type="text"
                    name="buttonLink"
                    value={formData.buttonLink}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">No Category</option>
                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Display Order</label>
                  <input
                    type="number"
                    name="order"
                    value={formData.order}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div className="flex items-center">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      name="isActive"
                      checked={formData.isActive}
                      onChange={handleChange}
                      className="w-4 h-4 text-orange-500 rounded focus:ring-orange-500"
                    />
                    <span className="text-sm font-medium text-gray-700">Active</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Banner Media (Image or Video)</label>

                {existingMedia && !newMediaFile && (
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="text-sm text-gray-600 mb-2">Current Media:</p>
                    <div className="relative inline-block max-w-full">
                      {existingMedia.type === 'video' ? (
                        <video
                          src={existingMedia.url}
                          controls
                          poster={existingMedia.thumbnail || ''}
                          className="max-h-48 rounded-lg shadow-md"
                          style={{ maxWidth: '100%' }}
                        />
                      ) : (
                        <img
                          src={existingMedia.url}
                          alt="Banner"
                          className="max-h-48 object-cover rounded-lg shadow-md"
                          onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                            e.currentTarget.src = 'https://placehold.co/600x200/fe7c1a/white?text=No+Image';
                          }}
                        />
                      )}
                      <div className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                        {existingMedia.type === 'video' ? <FiVideo size={14} /> : <FiImage size={14} />}
                        {existingMedia.type}
                      </div>
                    </div>
                    <p className="text-xs text-gray-400 mt-2">Upload a new file to replace this media.</p>
                  </div>
                )}

                {newMediaPreview && (
                  <div className="mb-4 relative inline-block max-w-full">
                    <p className="text-sm text-gray-600 mb-2">New Media Preview:</p>
                    <div className="relative">
                      {newMediaType === 'video' ? (
                        <video
                          src={newMediaPreview}
                          controls
                          className="max-h-48 rounded-lg shadow-md"
                          style={{ maxWidth: '100%' }}
                        />
                      ) : (
                        <img
                          src={newMediaPreview}
                          alt="New Preview"
                          className="max-h-48 object-cover rounded-lg shadow-md"
                        />
                      )}
                      <div className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                        {newMediaType === 'video' ? <FiVideo size={14} /> : <FiImage size={14} />}
                        {newMediaType}
                      </div>
                      <button
                        type="button"
                        onClick={clearNewMedia}
                        className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition"
                      >
                        <FiX size={16} />
                      </button>
                    </div>
                  </div>
                )}

                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <input
                    type="file"
                    accept="image/*,video/*"
                    onChange={handleMediaChange}
                    className="hidden"
                    id="mediaUpload"
                  />
                  <label
                    htmlFor="mediaUpload"
                    className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
                  >
                    <FiUpload />
                    {newMediaFile ? 'Change Media' : 'Upload New Media'}
                  </label>
                  <p className="text-xs text-gray-500 mt-2">
                    Images: JPG, PNG, WEBP, GIF (max 5MB) | Videos: MP4, WEBM, MOV (max 50MB)
                  </p>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-6 py-2 rounded-lg font-semibold hover:from-orange-600 hover:to-orange-700 transition disabled:opacity-50"
                >
                  {loading ? 'Updating...' : 'Update Banner'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/admin/banners')}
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

export default EditBanner;


