import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { ToastProvider } from './hooks/useToast.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AppLayout from './layouts/AppLayout.jsx';

// ─── Lazy-loaded pages ────────────────────────────────────────────────────────
const Landing        = lazy(() => import('./pages/Landing.jsx'));
const Login          = lazy(() => import('./pages/auth/Login.jsx'));
const Register       = lazy(() => import('./pages/auth/Register.jsx'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword.jsx'));
const ResetPassword  = lazy(() => import('./pages/auth/ResetPassword.jsx'));

// User pages
const UserDashboard  = lazy(() => import('./pages/user/Dashboard.jsx'));
const MealPlans      = lazy(() => import('./pages/user/MealPlans.jsx'));
const Nutrition      = lazy(() => import('./pages/user/Nutrition.jsx'));
const Progress       = lazy(() => import('./pages/user/Progress.jsx'));
const Reports        = lazy(() => import('./pages/user/Reports.jsx'));

// Shared pages
const Profile        = lazy(() => import('./pages/shared/Profile.jsx'));
const Settings       = lazy(() => import('./pages/shared/Settings.jsx'));

// Dietitian pages
const DietitianDashboard = lazy(() => import('./pages/dietitian/Dashboard.jsx'));
const DietitianClients   = lazy(() => import('./pages/dietitian/Clients.jsx'));
const DietitianMealPlans = lazy(() => import('./pages/dietitian/MealPlans.jsx'));
const ClientDetail       = lazy(() => import('./pages/dietitian/ClientDetail.jsx'));

// Admin pages
const AdminDashboard  = lazy(() => import('./pages/admin/Dashboard.jsx'));
const AdminUsers      = lazy(() => import('./pages/admin/Users.jsx'));
const AdminDietitians = lazy(() => import('./pages/admin/Dietitians.jsx'));
const AdminLogs       = lazy(() => import('./pages/admin/Logs.jsx'));

// 404
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

// ─── Spinner fallback ─────────────────────────────────────────────────────────
const PageLoader = () => (
  <Box display="flex" alignItems="center" justifyContent="center" minHeight="100vh">
    <CircularProgress color="primary" size={48} thickness={4} />
  </Box>
);

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />

            {/* Protected — User */}
            <Route element={<ProtectedRoute allowedRoles={['user']} />}>
              <Route element={<AppLayout />}>
                <Route path="/dashboard" element={<UserDashboard />} />
                <Route path="/meal-plans" element={<MealPlans />} />
                <Route path="/nutrition" element={<Nutrition />} />
                <Route path="/progress" element={<Progress />} />
                <Route path="/reports" element={<Reports />} />
              </Route>
            </Route>

            {/* Protected — Dietitian */}
            <Route element={<ProtectedRoute allowedRoles={['dietitian']} />}>
              <Route element={<AppLayout />}>
                <Route path="/dietitian/dashboard" element={<DietitianDashboard />} />
                <Route path="/dietitian/clients" element={<DietitianClients />} />
                <Route path="/dietitian/clients/:id" element={<ClientDetail />} />
                <Route path="/dietitian/meal-plans" element={<DietitianMealPlans />} />
              </Route>
            </Route>

            {/* Protected — Admin */}
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route element={<AppLayout />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/users" element={<AdminUsers />} />
                <Route path="/admin/dietitians" element={<AdminDietitians />} />
                <Route path="/admin/logs" element={<AdminLogs />} />
              </Route>
            </Route>

            {/* Protected — All roles */}
            <Route element={<ProtectedRoute allowedRoles={['user', 'dietitian', 'admin']} />}>
              <Route element={<AppLayout />}>
                <Route path="/profile" element={<Profile />} />
                <Route path="/settings" element={<Settings />} />
              </Route>
            </Route>

            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </ToastProvider>
    </BrowserRouter>
  );
}
