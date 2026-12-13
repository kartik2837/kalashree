

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUpload, FiX, FiArrowLeft } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/adminApi';
import Sidebar from '../../components/admin/Sidebar';

const AddCertificate: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    certificateId: '',
    studentName: '',
    courseName: '',
    issueDate: '',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');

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

  const generateCertificateId = () => {
    const prefix = 'CERT';
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    const newId = `${prefix}-${year}${month}-${random}`;
    setFormData({ ...formData, certificateId: newId });
    toast.success(`Certificate ID generated: ${newId}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.studentName || !formData.courseName || !formData.issueDate) {
      toast.error('Please fill all required fields');
      return;
    }

    if (!imageFile) {
      toast.error('Please upload certificate image');
      return;
    }

    setLoading(true);

    const submitData = new FormData();
    submitData.append('certificateId', formData.certificateId);
    submitData.append('studentName', formData.studentName);
    submitData.append('courseName', formData.courseName);
    submitData.append('issueDate', formData.issueDate);
    submitData.append('certificateImage', imageFile);

    try {
      const result = await adminApi.createCertificate(submitData);
      console.log('Create result:', result);
      toast.success('Certificate created successfully!');
      navigate('/admin/certificates');
    } catch (error: any) {
      console.error('Create error:', error);
      toast.error(error?.response?.data?.message || 'Failed to create certificate');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 overflow-y-auto">
        {/* Centered Container */}
        <div className="w-full flex justify-center py-8 px-4">
          <div className="w-full max-w-3xl">
            {/* Back Button */}
            <button
              onClick={() => navigate('/admin/certificates')}
              className="flex items-center gap-2 text-gray-600 hover:text-orange-600 transition-colors mb-6"
            >
              <FiArrowLeft className="w-4 h-4" />
              Back to Certificates
            </button>

            {/* Form */}
            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6">
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Add New Certificate</h1>
                <p className="text-gray-500 mt-1">Create a new digital certificate</p>
              </div>

              <div className="space-y-5">
                {/* Certificate ID */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Certificate ID
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      name="certificateId"
                      value={formData.certificateId}
                      onChange={handleChange}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                      placeholder="CERT-2024-0001"
                    />
                    <button
                      type="button"
                      onClick={generateCertificateId}
                      className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
                    >
                      Generate
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Leave empty to auto-generate</p>
                </div>

                {/* Student Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Certificate Name *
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
                   Confirm Certificate Name *
                  </label>
                  <input
                    type="text"
                    name="courseName"
                    value={formData.courseName}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Enter Certificate name"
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
                    Certificate Image *
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    {imagePreview ? (
                      <div className="relative inline-block">
                        <img
                          src={imagePreview}
                          alt="Certificate Preview"
                          className="max-h-48 max-w-full rounded-lg shadow-md"
                        />
                        <button
                          type="button"
                          onClick={removeImage}
                          className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition"
                        >
                          <FiX className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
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
                  </div>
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
                        Creating...
                      </div>
                    ) : (
                      'Create Certificate'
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

export default AddCertificate;