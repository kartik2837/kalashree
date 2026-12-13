
// import React, { useState, useEffect } from 'react';
// import { Link } from 'react-router-dom';
// import { FiPlus, FiEdit2, FiTrash2, FiEye, FiRefreshCw, FiSearch } from 'react-icons/fi';
// import toast from 'react-hot-toast';
// import { adminApi } from '../../api/adminApi';
// import Sidebar from '../../components/admin/Sidebar';

// interface Certificate {
//   _id: string;
//   certificateId: string;
//   studentName: string;
//   courseName: string;
//   issueDate: string;
//   certificateImage: string;
//   createdAt: string;
// }

// const CertificatesList: React.FC = () => {
//   const [certificates, setCertificates] = useState<Certificate[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [searchTerm, setSearchTerm] = useState('');

//   useEffect(() => {
//     fetchCertificates();
//   }, []);

//   const fetchCertificates = async () => {
//     try {
//       setLoading(true);
//       const data = await adminApi.getCertificates();
//       console.log('Fetched certificates:', data);
//       setCertificates(Array.isArray(data) ? data : []);
//     } catch (error: any) {
//       console.error('Fetch error:', error);
//       toast.error(error?.response?.data?.message || 'Failed to fetch certificates');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleDelete = async (id: string, certificateId: string) => {
//     if (window.confirm(`Are you sure you want to delete certificate "${certificateId}"?`)) {
//       try {
//         await adminApi.deleteCertificate(id);
//         toast.success('Certificate deleted successfully');
//         await fetchCertificates();
//       } catch (error: any) {
//         console.error('Delete error:', error);
//         toast.error(error?.response?.data?.message || 'Failed to delete certificate');
//       }
//     }
//   };

//   const filteredCertificates = certificates.filter(cert =>
//     cert.certificateId.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     cert.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     cert.courseName.toLowerCase().includes(searchTerm.toLowerCase())
//   );

//   return (
//     <div className="flex h-screen bg-gray-100">
//       <Sidebar />
//       <div className="flex-1 overflow-y-auto">
//         {/* Right Side Corner Container */}
//         <div className="w-full flex justify-end py-8 px-4">
//           <div className="w-full max-w-5xl mr-8">
//             {/* Header */}
//             <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
//               <div>
//                 <h1 className="text-2xl font-bold text-gray-800">Certificates</h1>
//                 <p className="text-gray-500 mt-1">Manage digital certificates</p>
//               </div>
//               <div className="flex gap-3">
//                 <button
//                   onClick={fetchCertificates}
//                   className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-200 transition"
//                 >
//                   <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
//                   Refresh
//                 </button>
//                 <Link
//                   to="/admin/certificates/add"
//                   className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:from-orange-600 hover:to-orange-700 transition"
//                 >
//                   <FiPlus /> Add Certificate
//                 </Link>
//               </div>
//             </div>

//             {/* Search Bar - Right Aligned */}
//             <div className="mb-6 flex justify-end">
//               <div className="relative w-full max-w-md">
//                 <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
//                 <input
//                   type="text"
//                   placeholder="Search by Certificate ID, Student Name or Course..."
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                   className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
//                 />
//               </div>
//             </div>

//             {/* Table */}
//             <div className="bg-white rounded-xl shadow-sm overflow-hidden">
//               <div className="overflow-x-auto">
//                 <table className="w-full">
//                   <thead className="bg-gray-50 border-b border-gray-200">
//                     <tr>
//                       <th className="text-center py-3 px-4 text-gray-600 font-semibold">Certificate ID</th>
//                       <th className="text-center py-3 px-4 text-gray-600 font-semibold">Student Name</th>
//                       <th className="text-center py-3 px-4 text-gray-600 font-semibold">Course</th>
//                       <th className="text-center py-3 px-4 text-gray-600 font-semibold">Issue Date</th>
//                       <th className="text-center py-3 px-4 text-gray-600 font-semibold">Image</th>
//                       <th className="text-center py-3 px-4 text-gray-600 font-semibold">Actions</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {loading ? (
//                       <tr>
//                         <td colSpan={6} className="text-center py-8">
//                           <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-500 mx-auto"></div>
//                           <p className="mt-2 text-gray-500">Loading certificates...</p>
//                         </td>
//                       </tr>
//                     ) : filteredCertificates.length === 0 ? (
//                       <tr>
//                         <td colSpan={6} className="text-center py-8 text-gray-500">
//                           <div className="flex flex-col items-center gap-2">
//                             {searchTerm ? (
//                               <>
//                                 <p>No certificates found matching "{searchTerm}"</p>
//                                 <button
//                                   onClick={() => setSearchTerm('')}
//                                   className="text-orange-600 hover:text-orange-700 font-medium"
//                                 >
//                                   Clear search →
//                                 </button>
//                               </>
//                             ) : (
//                               <>
//                                 <p>No certificates found</p>
//                                 <Link
//                                   to="/admin/certificates/add"
//                                   className="text-orange-600 hover:text-orange-700 font-medium"
//                                 >
//                                   Create your first certificate →
//                                 </Link>
//                               </>
//                             )}
//                           </div>
//                         </td>
//                       </tr>
//                     ) : (
//                       filteredCertificates.map((cert) => (
//                         <tr key={cert._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
//                           <td className="text-center py-3 px-4">
//                             <span className="font-mono text-orange-600 font-medium bg-orange-50 px-2 py-1 rounded">
//                               {cert.certificateId}
//                             </span>
//                           </td>
//                           <td className="text-center py-3 px-4 font-medium text-gray-800">
//                             {cert.studentName}
//                           </td>
//                           <td className="text-center py-3 px-4 text-gray-600">
//                             {cert.courseName}
//                           </td>
//                           <td className="text-center py-3 px-4 text-gray-600">
//                             {new Date(cert.issueDate).toLocaleDateString('en-US', {
//                               year: 'numeric',
//                               month: 'long',
//                               day: 'numeric'
//                             })}
//                           </td>
//                           <td className="text-center py-3 px-4">
//                             <button
//                               onClick={() => window.open(`https://ftprocess-kyqh.onrender.com${cert.certificateImage}`, '_blank')}
//                               className="inline-flex items-center justify-center gap-2 px-3 py-1 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
//                             >
//                               <FiEye className="w-4 h-4" />
//                               <span className="text-sm">View</span>
//                             </button>
//                           </td>
//                           <td className="text-center py-3 px-4">
//                             <div className="flex gap-2 justify-center">
//                               <Link
//                                 to={`/admin/certificates/edit/${cert._id}`}
//                                 className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors inline-flex items-center justify-center"
//                               >
//                                 <FiEdit2 className="w-4 h-4" />
//                               </Link>
//                               <button
//                                 onClick={() => handleDelete(cert._id, cert.certificateId)}
//                                 className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors inline-flex items-center justify-center"
//                               >
//                                 <FiTrash2 className="w-4 h-4" />
//                               </button>
//                             </div>
//                           </td>
//                         </tr>
//                       ))
//                     )}
//                   </tbody>
//                 </table>
//               </div>

//               {!loading && filteredCertificates.length > 0 && (
//                 <div className="bg-gray-50 border-t border-gray-200 px-6 py-3">
//                   <p className="text-sm text-gray-600 text-center">
//                     Showing {filteredCertificates.length} of {certificates.length} certificates
//                   </p>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default CertificatesList;







import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiEdit2, FiTrash2, FiEye, FiRefreshCw, FiSearch } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/adminApi';
import Sidebar from '../../components/admin/Sidebar';
// ✅ Import Certificate type from types
import type { Certificate } from '../../types';

const CertificatesList: React.FC = () => {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getCertificates();
      console.log('Fetched certificates:', data);
      // ✅ data already matches Certificate[] from API
      setCertificates(Array.isArray(data) ? data : []);
    } catch (error: any) {
      console.error('Fetch error:', error);
      toast.error(error?.response?.data?.message || 'Failed to fetch certificates');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, certificateId: string) => {
    if (window.confirm(`Are you sure you want to delete certificate "${certificateId}"?`)) {
      try {
        await adminApi.deleteCertificate(id);
        toast.success('Certificate deleted successfully');
        await fetchCertificates();
      } catch (error: any) {
        console.error('Delete error:', error);
        toast.error(error?.response?.data?.message || 'Failed to delete certificate');
      }
    }
  };

  // ✅ Use optional chaining and fallback for safety
  const filteredCertificates = certificates.filter(cert =>
    (cert.certificateId || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (cert.studentName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (cert.courseName || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 overflow-y-auto">
        <div className="w-full flex justify-end py-8 px-4">
          <div className="w-full max-w-5xl mr-8">
            {/* Header */}
            <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Certificates</h1>
                <p className="text-gray-500 mt-1">Manage digital certificates</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={fetchCertificates}
                  className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-200 transition"
                >
                  <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
                <Link
                  to="/admin/certificates/add"
                  className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:from-orange-600 hover:to-orange-700 transition"
                >
                  <FiPlus /> Add Certificate
                </Link>
              </div>
            </div>

            {/* Search Bar */}
            <div className="mb-6 flex justify-end">
              <div className="relative w-full max-w-md">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by Certificate ID, Student Name or Course..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="text-center py-3 px-4 text-gray-600 font-semibold">Certificate ID</th>
                      <th className="text-center py-3 px-4 text-gray-600 font-semibold">Student Name</th>
                      <th className="text-center py-3 px-4 text-gray-600 font-semibold">Course</th>
                      <th className="text-center py-3 px-4 text-gray-600 font-semibold">Issue Date</th>
                      <th className="text-center py-3 px-4 text-gray-600 font-semibold">Image</th>
                      <th className="text-center py-3 px-4 text-gray-600 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={6} className="text-center py-8">
                          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-500 mx-auto"></div>
                          <p className="mt-2 text-gray-500">Loading certificates...</p>
                        </td>
                      </tr>
                    ) : filteredCertificates.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-8 text-gray-500">
                          <div className="flex flex-col items-center gap-2">
                            {searchTerm ? (
                              <>
                                <p>No certificates found matching "{searchTerm}"</p>
                                <button
                                  onClick={() => setSearchTerm('')}
                                  className="text-orange-600 hover:text-orange-700 font-medium"
                                >
                                  Clear search →
                                </button>
                              </>
                            ) : (
                              <>
                                <p>No certificates found</p>
                                <Link
                                  to="/admin/certificates/add"
                                  className="text-orange-600 hover:text-orange-700 font-medium"
                                >
                                  Create your first certificate →
                                </Link>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredCertificates.map((cert) => (
                        <tr key={cert._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                          <td className="text-center py-3 px-4">
                            <span className="font-mono text-orange-600 font-medium bg-orange-50 px-2 py-1 rounded">
                              {cert.certificateId || 'N/A'}
                            </span>
                          </td>
                          <td className="text-center py-3 px-4 font-medium text-gray-800">
                            {cert.studentName || 'Unknown'}
                          </td>
                          <td className="text-center py-3 px-4 text-gray-600">
                            {cert.courseName || 'N/A'}
                          </td>
                          <td className="text-center py-3 px-4 text-gray-600">
                            {cert.issueDate 
                              ? new Date(cert.issueDate).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric'
                                })
                              : 'N/A'
                            }
                          </td>
                          <td className="text-center py-3 px-4">
                            <button
                              onClick={() => window.open(`https://ftprocess-kyqh.onrender.com${cert.certificateImage || ''}`, '_blank')}
                              className="inline-flex items-center justify-center gap-2 px-3 py-1 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            >
                              <FiEye className="w-4 h-4" />
                              <span className="text-sm">View</span>
                            </button>
                          </td>
                          <td className="text-center py-3 px-4">
                            <div className="flex gap-2 justify-center">
                              <Link
                                to={`/admin/certificates/edit/${cert._id}`}
                                className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors inline-flex items-center justify-center"
                              >
                                <FiEdit2 className="w-4 h-4" />
                              </Link>
                              <button
                                onClick={() => handleDelete(cert._id, cert.certificateId || '')}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors inline-flex items-center justify-center"
                              >
                                <FiTrash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {!loading && filteredCertificates.length > 0 && (
                <div className="bg-gray-50 border-t border-gray-200 px-6 py-3">
                  <p className="text-sm text-gray-600 text-center">
                    Showing {filteredCertificates.length} of {certificates.length} certificates
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificatesList;










