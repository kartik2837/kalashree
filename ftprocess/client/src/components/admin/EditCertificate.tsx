import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FiUpload, FiX, FiArrowLeft } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/adminApi';
import Sidebar from '../../components/admin/Sidebar';

const EditCertificate: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [formData, setFormData] = useState({
    certificateId: '',
    studentName: '',
    courseName: '',
    issueDate: '',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [existingImage, setExistingImage] = useState<string>('');

  useEffect(() => {
    if (id) {
      fetchCertificate();
    }
  }, [id]);

  const fetchCertificate = async () => {
    try {
      setFetching(true);
      const data = await adminApi.getCertificateById(id!);
      console.log('Certificate data:', data);
      
      setFormData({
        certificateId: data.certificateId || '',
        studentName: data.studentName || '',
        courseName: data.courseName || '',
        issueDate: data.issueDate ? new Date(data.issueDate).toISOString().split('T')[0] : '',
      });
      
      if (data.certificateImage) {
        setExistingImage(data.certificateImage);
      }
    } catch (error: any) {
      console.error('Fetch error:', error);
      toast.error(error?.response?.data?.message || 'Failed to fetch certificate');
      navigate('/admin/certificates');
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB');
        return;
      }
      if (!file.type.startsWith('image/')) {
        toast.error('Please upload an image file');
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview('');
  };

  const removeExistingImage = () => {
    setExistingImage('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.studentName || !formData.courseName || !formData.issueDate) {
      toast.error('Please fill all required fields');
      return;
    }

    setLoading(true);

    const submitData = new FormData();
    submitData.append('certificateId', formData.certificateId);
    submitData.append('studentName', formData.studentName);
    submitData.append('courseName', formData.courseName);
    submitData.append('issueDate', formData.issueDate);
    
    if (imageFile) {
      submitData.append('certificateImage', imageFile);
    }

    try {
      const result = await adminApi.updateCertificate(id!, submitData);
      console.log('Update result:', result);
      toast.success('Certificate updated successfully!');
      navigate('/admin/certificates');
    } catch (error: any) {
      console.error('Update error:', error);
      toast.error(error?.response?.data?.message || 'Failed to update certificate');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex h-screen bg-gray-100">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Header with Back Button */}
          <div className="mb-6">
            <button
              onClick={() => navigate('/admin/certificates')}
              className="flex items-center gap-2 text-gray-600 hover:text-orange-600 transition-colors mb-4"
            >
              <FiArrowLeft className="w-4 h-4" />
              Back to Certificates
            </button>
            <h1 className="text-2xl font-bold text-gray-800">Edit Certificate</h1>
            <p className="text-gray-500 mt-1">Update certificate information</p>
          </div>

          {/* Form Centered */}
          <div className="flex justify-center">
            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 w-full max-w-2xl">
              <div className="space-y-5">
                {/* Certificate ID */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Certificate ID
                  </label>
                  <input
                    type="text"
                    name="certificateId"
                    value={formData.certificateId}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 bg-gray-50"
                    placeholder="CERT-2024-0001"
                    readOnly
                  />
                  <p className="text-xs text-gray-500 mt-1">Certificate ID cannot be changed</p>
                </div>

                {/* Student Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Student Name *
                  </label>
                  <input
                    type="text"
                    name="studentName"
                    value={formData.studentName}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Enter student full name"
                  />
                </div>

                {/* Course Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Course Name *
                  </label>
                  <input
                    type="text"
                    name="courseName"
                    value={formData.courseName}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Enter course name"
                  />
                </div>

                {/* Issue Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Issue Date *
                  </label>
                  <input
                    type="date"
                    name="issueDate"
                    value={formData.issueDate}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                {/* Certificate Image */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Certificate Image
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    {/* Current Image */}
                    {existingImage && !imagePreview && (
                      <div className="relative inline-block mb-4">
                        <img
                          src={`http://localhost:5000${existingImage}`}
                          alt="Current Certificate"
                          className="max-h-48 max-w-full rounded-lg shadow-md"
                        />
                        <button
                          type="button"
                          onClick={removeExistingImage}
                          className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition"
                        >
                          <FiX className="w-4 h-4" />
                        </button>
                        <p className="text-xs text-gray-500 mt-2">Current Image (Click X to remove)</p>
                      </div>
                    )}

                    {/* New Image Preview */}
                    {imagePreview && (
                      <div className="relative inline-block mb-4">
                        <img
                          src={imagePreview}
                          alt="New Certificate Preview"
                          className="max-h-48 max-w-full rounded-lg shadow-md"
                        />
                        <button
                          type="button"
                          onClick={removeImage}
                          className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition"
                        >
                          <FiX className="w-4 h-4" />
                        </button>
                        <p className="text-xs text-green-600 mt-2">New Image (Will replace current)</p>
                      </div>
                    )}

                    {/* Upload Button */}
                    {!existingImage && !imagePreview && (
                      <>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                          id="imageUpload"
                        />
                        <label
                          htmlFor="imageUpload"
                          className="cursor-pointer inline-flex flex-col items-center gap-2"
                        >
                          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition">
                            <FiUpload className="w-6 h-6 text-gray-500" />
                          </div>
                          <span className="text-sm text-gray-600">Click to upload certificate image</span>
                          <span className="text-xs text-gray-400">PNG, JPG, JPEG up to 5MB</span>
                        </label>
                      </>
                    )}

                    {/* Change Image Button when image exists */}
                    {existingImage && !imagePreview && (
                      <div className="mt-4">
                        <button
                          type="button"
                          onClick={() => document.getElementById('imageUpload')?.click()}
                          className="text-sm text-orange-600 hover:text-orange-700"
                        >
                          Change Image
                        </button>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                          id="imageUpload"
                        />
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {!existingImage && !imagePreview && 'Certificate image is required'}
                    {existingImage && !imagePreview && 'Keep current image or upload new one'}
                    {imagePreview && 'New image will replace the current one'}
                  </p>
                </div>

                {/* Submit Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 text-white py-2 rounded-lg font-semibold hover:from-orange-600 hover:to-orange-700 transition disabled:opacity-50"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center gap-2">
                        <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                        Updating...
                      </div>
                    ) : (
                      'Update Certificate'
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/admin/certificates')}
                    className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-50 transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditCertificate;