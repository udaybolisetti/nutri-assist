import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectCurrentUser, selectIsAuthenticated } from '../store/slices/authSlice.js';
import { Box, CircularProgress } from '@mui/material';

/**
 * ProtectedRoute — redirects unauthenticated users to /login
 * and unauthorized roles to their correct dashboard.
 */
export default function ProtectedRoute({ allowedRoles = [] }) {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectCurrentUser);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    // Redirect to correct dashboard
    const roleDashboard = {
      user: '/dashboard',
      dietitian: '/dietitian/dashboard',
      admin: '/admin/dashboard',
    };
    return <Navigate to={roleDashboard[user?.role] || '/'} replace />;
  }

  return <Outlet />;
}
