


// // src/components/admin/UsersList.tsx
// import React, { useState, useEffect } from 'react';
// import Sidebar from '../../components/admin/Sidebar';
// import { adminApi } from '../../api/adminApi';
// import type { User } from '../../types';
// import { FiTrash2, FiUserCheck, FiUserX, FiRefreshCw, FiSearch } from 'react-icons/fi';
// import toast from 'react-hot-toast';

// const UsersList: React.FC = () => {
//   const [users, setUsers] = useState<User[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [searchTerm, setSearchTerm] = useState('');

//   useEffect(() => {
//     fetchUsers();
//   }, []);

//   const fetchUsers = async () => {
//     try {
//       setLoading(true);
//       const data: any = await adminApi.getUsers();
//       console.log('📦 Users fetched:', data);
      
//       let usersArray: User[] = [];
//       if (Array.isArray(data)) {
//         usersArray = data;
//       } else if (data && data.data && Array.isArray(data.data)) {
//         usersArray = data.data;
//       } else if (data && data.users && Array.isArray(data.users)) {
//         usersArray = data.users;
//       }
      
//       setUsers(usersArray);
//     } catch (error) {
//       console.error('❌ Error fetching users:', error);
//       toast.error('Failed to fetch users');
//       setUsers([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleToggleStatus = async (id: string, currentStatus: boolean) => {
//     try {
//       await adminApi.updateUserStatus(id, !currentStatus);
//       toast.success(`User ${!currentStatus ? 'activated' : 'deactivated'}`);
//       fetchUsers();
//     } catch (error) {
//       toast.error('Failed to update user status');
//     }
//   };

//   const handleDelete = async (id: string, name: string) => {
//     if (window.confirm(`Are you sure you want to delete user "${name}"?`)) {
//       try {
//         await adminApi.deleteUser(id);
//         toast.success('User deleted successfully');
//         fetchUsers();
//       } catch (error) {
//         toast.error('Failed to delete user');
//       }
//     }
//   };

//   const filteredUsers = users.filter(user =>
//     user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     user.email?.toLowerCase().includes(searchTerm.toLowerCase())
//   );

//   return (
//     <div className="min-h-screen bg-gray-100">
//       <Sidebar />
//       <div className="ml-64 p-6">
//         {/* Header */}
//         <div className="flex justify-between items-center mb-6">
//           <div>
//             <h1 className="text-2xl font-bold text-gray-800">Users</h1>
//             <p className="text-gray-500 mt-1">Manage customer accounts</p>
//           </div>
//           <button
//             onClick={fetchUsers}
//             className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-200 transition"
//           >
//             <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
//             Refresh
//           </button>
//         </div>

//         {/* Stats */}
//         <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
//           <div className="bg-white rounded-xl shadow-sm p-4">
//             <p className="text-gray-500 text-sm">Total Users</p>
//             <p className="text-2xl font-bold text-gray-800">{users.length}</p>
//           </div>
//           <div className="bg-white rounded-xl shadow-sm p-4">
//             <p className="text-gray-500 text-sm">Active Users</p>
//             <p className="text-2xl font-bold text-green-600">
//               {users.filter(u => u.isActive).length}
//             </p>
//           </div>
//           <div className="bg-white rounded-xl shadow-sm p-4">
//             <p className="text-gray-500 text-sm">Inactive Users</p>
//             <p className="text-2xl font-bold text-red-600">
//               {users.filter(u => !u.isActive).length}
//             </p>
//           </div>
//         </div>

//         {/* Search */}
//         <div className="mb-6">
//           <div className="relative max-w-md">
//             <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
//             <input
//               type="text"
//               placeholder="Search users by name or email..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
//             />
//           </div>
//         </div>

//         {/* Table */}
//         <div className="bg-white rounded-xl shadow-sm overflow-hidden">
//           <div className="overflow-x-auto">
//             <table className="w-full">
//               <thead className="bg-gray-50 border-b border-gray-200">
//                 <tr>
//                   <th className="text-left py-3 px-4 text-gray-600 font-semibold text-sm">Name</th>
//                   <th className="text-left py-3 px-4 text-gray-600 font-semibold text-sm">Email</th>
//                   <th className="text-left py-3 px-4 text-gray-600 font-semibold text-sm">Role</th>
//                   <th className="text-left py-3 px-4 text-gray-600 font-semibold text-sm">Joined</th>
//                   <th className="text-left py-3 px-4 text-gray-600 font-semibold text-sm">Status</th>
//                   <th className="text-left py-3 px-4 text-gray-600 font-semibold text-sm">Actions</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {loading ? (
//                   <tr>
//                     <td colSpan={6} className="text-center py-8">
//                       <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-500 mx-auto"></div>
//                       <p className="mt-2 text-gray-500">Loading users...</p>
//                     </td>
//                   </tr>
//                 ) : filteredUsers.length === 0 ? (
//                   <tr>
//                     <td colSpan={6} className="text-center py-8 text-gray-500">
//                       {searchTerm ? 'No users found matching your search' : 'No users found'}
//                     </td>
//                   </tr>
//                 ) : (
//                   filteredUsers.map((user) => (
//                     <tr key={user._id} className="border-b border-gray-100 hover:bg-gray-50 transition">
//                       <td className="py-3 px-4 font-medium text-gray-800">
//                         {user.name || 'Unknown'}
//                       </td>
//                       <td className="py-3 px-4 text-gray-600">{user.email}</td>
//                       <td className="py-3 px-4">
//                         <span className={`px-2 py-1 rounded-full text-xs font-medium ${
//                           user.role === 'admin' 
//                             ? 'bg-purple-100 text-purple-700' 
//                             : 'bg-blue-100 text-blue-700'
//                         }`}>
//                           {user.role || 'customer'}
//                         </span>
//                       </td>
//                       <td className="py-3 px-4 text-gray-600 text-sm">
//                         {user.createdAt 
//                           ? new Date(user.createdAt).toLocaleDateString('en-IN', {
//                               day: 'numeric',
//                               month: 'short',
//                               year: 'numeric'
//                             })
//                           : 'N/A'
//                         }
//                       </td>
//                       <td className="py-3 px-4">
//                         <span className={`px-2 py-1 rounded-full text-xs font-medium ${
//                           user.isActive 
//                             ? 'bg-green-100 text-green-700' 
//                             : 'bg-red-100 text-red-700'
//                         }`}>
//                           {user.isActive ? 'Active' : 'Inactive'}
//                         </span>
//                       </td>
//                       <td className="py-3 px-4">
//                         <div className="flex gap-2">
//                           {user.role !== 'admin' && (
//                             <>
//                               <button
//                                 onClick={() => handleToggleStatus(user._id, user.isActive)}
//                                 className={`p-2 rounded-lg transition ${
//                                   user.isActive
//                                     ? 'text-red-600 hover:bg-red-50'
//                                     : 'text-green-600 hover:bg-green-50'
//                                 }`}
//                                 title={user.isActive ? 'Deactivate' : 'Activate'}
//                               >
//                                 {user.isActive ? <FiUserX className="w-4 h-4" /> : <FiUserCheck className="w-4 h-4" />}
//                               </button>
//                               <button
//                                 onClick={() => handleDelete(user._id, user.name || 'User')}
//                                 className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
//                                 title="Delete"
//                               >
//                                 <FiTrash2 className="w-4 h-4" />
//                               </button>
//                             </>
//                           )}
//                           {user.role === 'admin' && (
//                             <span className="text-xs text-gray-400 self-center">Admin</span>
//                           )}
//                         </div>
//                       </td>
//                     </tr>
//                   ))
//                 )}
//               </tbody>
//             </table>
//           </div>
          
//           {!loading && filteredUsers.length > 0 && (
//             <div className="bg-gray-50 border-t border-gray-200 px-6 py-3">
//               <p className="text-sm text-gray-600">
//                 Showing {filteredUsers.length} of {users.length} users
//               </p>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default UsersList;








import { useState, useEffect } from 'react';
import Sidebar from '../../components/admin/Sidebar';
import { adminApi } from '../../api/adminApi';
// ✅ Local User interface
interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  phone?: string;
  fullName?: string;
}
import { FiTrash2, FiUserCheck, FiUserX, FiRefreshCw, FiSearch } from 'react-icons/fi';
import toast from 'react-hot-toast';

const UsersList: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data: any = await adminApi.getUsers();
      console.log('📦 Users fetched:', data);
      
      let usersArray: User[] = [];
      if (Array.isArray(data)) {
        usersArray = data;
      } else if (data && data.data && Array.isArray(data.data)) {
        usersArray = data.data;
      } else if (data && data.users && Array.isArray(data.users)) {
        usersArray = data.users;
      }
      
      setUsers(usersArray);
    } catch (error) {
      console.error('❌ Error fetching users:', error);
      toast.error('Failed to fetch users');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    try {
      await adminApi.updateUserStatus(id, !currentStatus);
      toast.success(`User ${!currentStatus ? 'activated' : 'deactivated'}`);
      fetchUsers();
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete user "${name}"?`)) {
      try {
        await adminApi.deleteUser(id);
        toast.success('User deleted successfully');
        fetchUsers();
      } catch (error) {
        toast.error('Failed to delete user');
      }
    }
  };

  const filteredUsers = users.filter(user =>
    user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-100">
      <Sidebar />
      <div className="ml-64 p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Users</h1>
            <p className="text-gray-500 mt-1">Manage customer accounts</p>
          </div>
          <button
            onClick={fetchUsers}
            className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-200 transition"
          >
            <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <p className="text-gray-500 text-sm">Total Users</p>
            <p className="text-2xl font-bold text-gray-800">{users.length}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <p className="text-gray-500 text-sm">Active Users</p>
            <p className="text-2xl font-bold text-green-600">
              {users.filter(u => u.isActive).length}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <p className="text-gray-500 text-sm">Inactive Users</p>
            <p className="text-2xl font-bold text-red-600">
              {users.filter(u => !u.isActive).length}
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search users by name or email..."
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
                  <th className="text-left py-3 px-4 text-gray-600 font-semibold text-sm">Name</th>
                  <th className="text-left py-3 px-4 text-gray-600 font-semibold text-sm">Email</th>
                  <th className="text-left py-3 px-4 text-gray-600 font-semibold text-sm">Role</th>
                  <th className="text-left py-3 px-4 text-gray-600 font-semibold text-sm">Joined</th>
                  <th className="text-left py-3 px-4 text-gray-600 font-semibold text-sm">Status</th>
                  <th className="text-left py-3 px-4 text-gray-600 font-semibold text-sm">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-500 mx-auto"></div>
                      <p className="mt-2 text-gray-500">Loading users...</p>
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-gray-500">
                      {searchTerm ? 'No users found matching your search' : 'No users found'}
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user._id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                      <td className="py-3 px-4 font-medium text-gray-800">
                        {user.name || 'Unknown'}
                      </td>
                      <td className="py-3 px-4 text-gray-600">{user.email}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          user.role === 'admin' 
                            ? 'bg-purple-100 text-purple-700' 
                            : 'bg-blue-100 text-blue-700'
                        }`}>
                          {user.role || 'customer'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-600 text-sm">
                        {user.createdAt 
                          ? new Date(user.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })
                          : 'N/A'
                        }
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          user.isActive 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {user.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          {user.role !== 'admin' && (
                            <>
                              <button
                                onClick={() => handleToggleStatus(user._id, user.isActive)}
                                className={`p-2 rounded-lg transition ${
                                  user.isActive
                                    ? 'text-red-600 hover:bg-red-50'
                                    : 'text-green-600 hover:bg-green-50'
                                }`}
                                title={user.isActive ? 'Deactivate' : 'Activate'}
                              >
                                {user.isActive ? <FiUserX className="w-4 h-4" /> : <FiUserCheck className="w-4 h-4" />}
                              </button>
                              <button
                                onClick={() => handleDelete(user._id, user.name || 'User')}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                                title="Delete"
                              >
                                <FiTrash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          {user.role === 'admin' && (
                            <span className="text-xs text-gray-400 self-center">Admin</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          {!loading && filteredUsers.length > 0 && (
            <div className="bg-gray-50 border-t border-gray-200 px-6 py-3">
              <p className="text-sm text-gray-600">
                Showing {filteredUsers.length} of {users.length} users
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UsersList;

