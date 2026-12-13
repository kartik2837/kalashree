
// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import Sidebar from '../../components/admin/Sidebar';
// import Header from '../../components/admin/Header';
// import { adminApi } from '../../api/adminApi';
// import { FiUpload, FiX } from 'react-icons/fi';
// import toast from 'react-hot-toast';

// const AddBanner: React.FC = () => {
//   const navigate = useNavigate();
//   const [loading, setLoading] = useState(false);
//   const [title, setTitle] = useState('');
//   const [subtitle, setSubtitle] = useState('');
//   const [buttonText, setButtonText] = useState('Shop Now');
//   const [buttonLink, setButtonLink] = useState('/products');
//   const [order, setOrder] = useState(0);
//   const [image, setImage] = useState<File | null>(null);
//   const [preview, setPreview] = useState('');

//   const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (file) {
//       if (file.size > 5 * 1024 * 1024) {
//         toast.error('Image size should be less than 5MB');
//         return;
//       }

//       const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
//       if (!allowedTypes.includes(file.type)) {
//         toast.error('Only JPG, PNG, GIF, WEBP images are allowed');
//         return;
//       }

//       setImage(file);
//       setPreview(URL.createObjectURL(file));
//     }
//   };

//   const clearPreview = () => {
//     setImage(null);
//     setPreview('');
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();

//     if (!image) {
//       toast.error('Please upload a banner image');
//       return;
//     }

//     setLoading(true);

//     const formData = new FormData();
//     formData.append('image', image);
//     if (title) formData.append('title', title);
//     if (subtitle) formData.append('subtitle', subtitle);
//     if (buttonText) formData.append('buttonText', buttonText);
//     if (buttonLink) formData.append('buttonLink', buttonLink);
//     formData.append('order', String(order));
//     formData.append('isActive', 'true');

//     try {
//       await adminApi.createBanner(formData);
//       toast.success('Banner created successfully');
//       navigate('/admin/banners');
//     } catch (error: any) {
//       console.error('Create banner error:', error);
//       const errorMessage = error.response?.data?.message || 'Failed to create banner';
//       toast.error(errorMessage);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="flex">
//       <Sidebar />
//       <div className="flex-1 ml-64">
//         <Header />
//         <div className="p-6 bg-gray-50 min-h-screen">
//           <div className="mb-6">
//             <h1 className="text-2xl font-bold text-gray-800">Add New Banner</h1>
//             <p className="text-gray-500 mt-1">Upload banner image for homepage slider</p>
//           </div>

//           <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 max-w-2xl">
//             <div className="space-y-6">
//               {/* Banner Image Upload */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Banner Image <span className="text-red-500">*</span>
//                 </label>
//                 <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
//                   <input
//                     type="file"
//                     accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
//                     onChange={handleImageChange}
//                     className="hidden"
//                     id="imageUpload"
//                   />
//                   <label
//                     htmlFor="imageUpload"
//                     className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
//                   >
//                     <FiUpload />
//                     Choose Image
//                   </label>
//                   <p className="text-xs text-gray-500 mt-2">
//                     Recommended size: 1920 x 600px. Max size: 5MB
//                   </p>

//                   {/* Image Preview */}
//                   {preview && (
//                     <div className="mt-4 relative inline-block">
//                       <img
//                         src={preview}
//                         alt="Preview"
//                         className="max-h-48 object-cover rounded-lg shadow-md"
//                       />
//                       <button
//                         type="button"
//                         onClick={clearPreview}
//                         className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition"
//                       >
//                         <FiX size={16} />
//                       </button>
//                     </div>
//                   )}
//                 </div>
//               </div>

//               {/* Banner Text Content */}
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Title (Optional)
//                   </label>
//                   <input
//                     type="text"
//                     value={title}
//                     onChange={(e) => setTitle(e.target.value)}
//                     placeholder="e.g., Industrial Pumps"
//                     className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Subtitle (Optional)
//                   </label>
//                   <input
//                     type="text"
//                     value={subtitle}
//                     onChange={(e) => setSubtitle(e.target.value)}
//                     placeholder="e.g., High Quality Solutions"
//                     className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
//                   />
//                 </div>
//               </div>

//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Button Text (Optional)
//                   </label>
//                   <input
//                     type="text"
//                     value={buttonText}
//                     onChange={(e) => setButtonText(e.target.value)}
//                     placeholder="Shop Now"
//                     className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Button Link (Optional)
//                   </label>
//                   <input
//                     type="text"
//                     value={buttonLink}
//                     onChange={(e) => setButtonLink(e.target.value)}
//                     placeholder="/products"
//                     className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
//                   />
//                 </div>
//               </div>

//               {/* Order */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Display Order
//                 </label>
//                 <input
//                   type="number"
//                   value={order}
//                   onChange={(e) => setOrder(parseInt(e.target.value) || 0)}
//                   placeholder="0, 1, 2..."
//                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
//                 />
//                 <p className="text-xs text-gray-500 mt-1">
//                   Lower number = displayed first
//                 </p>
//               </div>

//               {/* Form Buttons */}
//               <div className="flex gap-3 pt-4">
//                 <button
//                   type="submit"
//                   disabled={loading}
//                   className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-6 py-2 rounded-lg font-semibold hover:from-orange-600 hover:to-orange-700 transition disabled:opacity-50"
//                 >
//                   {loading ? 'Creating...' : 'Create Banner'}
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

// export default AddBanner;












import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/admin/Sidebar';
import Header from '../../components/admin/Header';
import { adminApi } from '../../api/adminApi';
import { FiUpload, FiX, FiVideo, FiImage } from 'react-icons/fi';
import toast from 'react-hot-toast';

const AddBanner: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [buttonText, setButtonText] = useState('Shop Now');
  const [buttonLink, setButtonLink] = useState('/products');
  const [order, setOrder] = useState(0);
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string>('');
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null);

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
      toast.error('Only images (JPG, PNG, GIF, WEBP) and videos (MP4, WEBM, MOV) are allowed');
      return;
    }

    // Cleanup previous preview
    if (mediaPreview) URL.revokeObjectURL(mediaPreview);

    setMediaFile(file);
    setMediaType(isVideo ? 'video' : 'image');
    setMediaPreview(URL.createObjectURL(file));
  };

  const clearPreview = () => {
    if (mediaPreview) URL.revokeObjectURL(mediaPreview);
    setMediaFile(null);
    setMediaPreview('');
    setMediaType(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!mediaFile) {
      toast.error('Please upload a banner image or video');
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append('media', mediaFile); // ✅ backend expects 'media'
    if (title) formData.append('title', title);
    if (subtitle) formData.append('subtitle', subtitle);
    if (buttonText) formData.append('buttonText', buttonText);
    if (buttonLink) formData.append('buttonLink', buttonLink);
    formData.append('order', String(order));
    formData.append('isActive', 'true');

    try {
      await adminApi.createBanner(formData);
      toast.success('Banner created successfully');
      navigate('/admin/banners');
    } catch (error: any) {
      console.error('Create banner error:', error);
      toast.error(error.response?.data?.message || 'Failed to create banner');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Header />
        <div className="p-6 bg-gray-50 min-h-screen">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Add New Banner</h1>
            <p className="text-gray-500 mt-1">Upload banner image or video for homepage slider</p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 max-w-2xl">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Banner Media (Image or Video) <span className="text-red-500">*</span>
                </label>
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
                    Choose Image or Video
                  </label>
                  <p className="text-xs text-gray-500 mt-2">
                    Recommended: 1920x600px for images. Max 5MB for images, 50MB for videos.
                  </p>

                  {mediaPreview && (
                    <div className="mt-4 relative inline-block max-w-full">
                      {mediaType === 'video' ? (
                        <video
                          src={mediaPreview}
                          controls
                          className="max-h-48 rounded-lg shadow-md"
                          style={{ maxWidth: '100%' }}
                        />
                      ) : (
                        <img
                          src={mediaPreview}
                          alt="Preview"
                          className="max-h-48 object-cover rounded-lg shadow-md"
                        />
                      )}
                      <div className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                        {mediaType === 'video' ? <FiVideo size={14} /> : <FiImage size={14} />}
                        {mediaType}
                      </div>
                      <button
                        type="button"
                        onClick={clearPreview}
                        className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition"
                      >
                        <FiX size={16} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Title (Optional)</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Industrial Pumps"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Subtitle (Optional)</label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="e.g., High Quality Solutions"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Button Text (Optional)</label>
                  <input
                    type="text"
                    value={buttonText}
                    onChange={(e) => setButtonText(e.target.value)}
                    placeholder="Shop Now"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Button Link (Optional)</label>
                  <input
                    type="text"
                    value={buttonLink}
                    onChange={(e) => setButtonLink(e.target.value)}
                    placeholder="/products"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Display Order</label>
                <input
                  type="number"
                  value={order}
                  onChange={(e) => setOrder(parseInt(e.target.value) || 0)}
                  placeholder="0, 1, 2..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <p className="text-xs text-gray-500 mt-1">Lower number = displayed first</p>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-6 py-2 rounded-lg font-semibold hover:from-orange-600 hover:to-orange-700 transition disabled:opacity-50"
                >
                  {loading ? 'Creating...' : 'Create Banner'}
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

export default AddBanner;