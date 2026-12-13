// import React from 'react';
// import { Navigate } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';

// interface ProtectedRouteProps {
//   children: React.ReactNode;
// }

// const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
//   const { isAuthenticated, loading } = useAuth();

//   if (loading) {
//     return (
//       <div className="flex justify-center items-center h-screen">
//         <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//       </div>
//     );
//   }

//   if (!isAuthenticated) {
//     return <Navigate to="/login" replace />;
//   }

//   return <>{children}</>;
// };

// export default ProtectedRoute;






// src/components/ProtectedRoute.tsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
  redirectTo?: string;
  adminRedirectTo?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requireAdmin = false,
  redirectTo = '/login',
  adminRedirectTo = '/admin/login'
}) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to={adminRedirectTo} replace />;
  }

  return <>{children}</>;
};

// Specialized variants
export const AdminRoute: React.FC<Omit<ProtectedRouteProps, 'requireAdmin'>> = (props) => (
  <ProtectedRoute {...props} requireAdmin={true} redirectTo="/login" adminRedirectTo="/admin/login" />
);

export const CustomerRoute: React.FC<ProtectedRouteProps> = (props) => (
  <ProtectedRoute {...props} requireAdmin={false} redirectTo="/login" />
);

export default ProtectedRoute;






// import { Navigate } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';

// // ✅ CustomerRoute - Only for pages that need login
// export const CustomerRoute = ({ children }: { children: React.ReactNode }) => {
//   const { isAuthenticated, loading } = useAuth();
  
//   // Show loading while checking auth
//   if (loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
//       </div>
//     );
//   }
  
//   // ✅ If not authenticated, redirect to login
//   if (!isAuthenticated) {
//     return <Navigate to="/login" replace />;
//   }
  
//   return <>{children}</>;
// };

// // ✅ AdminRoute - Only for admin pages
// export const AdminRoute = ({ children }: { children: React.ReactNode }) => {
//   const { isAuthenticated, isAdmin, loading } = useAuth();
  
//   if (loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
//       </div>
//     );
//   }
  
//   if (!isAuthenticated || !isAdmin) {
//     return <Navigate to="/admin/login" replace />;
//   }
  
//   return <>{children}</>;
// };

// export default CustomerRoute;