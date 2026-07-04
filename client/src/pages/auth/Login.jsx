import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  Box, Card, CardContent, Typography, TextField, Button, InputAdornment,
  IconButton, Divider, Chip, CircularProgress, Alert,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import { setCredentials } from '../../store/slices/authSlice.js';
import { authService } from '../../services/index.js';
import { useToast } from '../../hooks/useToast.jsx';
import AuthLayout from '../../layouts/AuthLayout.jsx';

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const from = location.state?.from?.pathname;
  const { register, handleSubmit, formState: { errors } } = useForm();

  const roleDashboard = { user: '/dashboard', dietitian: '/dietitian/dashboard', admin: '/admin/dashboard' };

  const onSubmit = async (data) => {
    setLoading(true);
    setError('');
    try {
      const res = await authService.login(data);
      const { user, accessToken, refreshToken } = res.data;
      dispatch(setCredentials({ user, accessToken }));
      if (refreshToken) localStorage.setItem('nutri-refresh', refreshToken);
      toast.success(`Welcome back, ${user.name}! 👋`);
      navigate(from || roleDashboard[user.role] || '/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Welcome Back" subtitle="Sign in to your Nutri-Assist account">
      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}

        <TextField
          id="login-email"
          fullWidth label="Email Address" type="email" margin="normal"
          InputProps={{ startAdornment: <InputAdornment position="start"><EmailIcon color="action" /></InputAdornment> }}
          {...register('email', { required: 'Email is required', pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' } })}
          error={!!errors.email} helperText={errors.email?.message}
        />

        <TextField
          id="login-password"
          fullWidth label="Password" type={showPassword ? 'text' : 'password'} margin="normal"
          InputProps={{
            startAdornment: <InputAdornment position="start"><LockIcon color="action" /></InputAdornment>,
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={() => setShowPassword(p => !p)}>
                  {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                </IconButton>
              </InputAdornment>
            ),
          }}
          {...register('password', { required: 'Password is required' })}
          error={!!errors.password} helperText={errors.password?.message}
        />

        <Box sx={{ textAlign: 'right', mt: 0.5, mb: 2 }}>
          <Typography component={Link} to="/forgot-password" variant="body2" sx={{ color: 'primary.main', textDecoration: 'none', fontWeight: 600, '&:hover': { textDecoration: 'underline' } }}>
            Forgot password?
          </Typography>
        </Box>

        <Button id="login-submit-btn" type="submit" fullWidth variant="contained" size="large" disabled={loading}
          sx={{ py: 1.5, borderRadius: 2.5, fontSize: '1rem', mb: 2 }}>
          {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
        </Button>

        <Divider><Typography variant="caption" color="text.secondary" sx={{ px: 1 }}>Demo Accounts</Typography></Divider>

        <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'center' }}>
          {[
            { label: 'Admin', email: 'admin@nutri-assist.com', pwd: 'Admin@1234' },
            { label: 'Dietitian', email: 'priya@nutri-assist.com', pwd: 'Diet@1234' },
            { label: 'User', email: 'arjun@example.com', pwd: 'User@1234' },
          ].map((demo) => (
            <Chip
              key={demo.label}
              label={`${demo.label}`}
              onClick={() => {
                document.getElementById('login-email')._reactFiber || onSubmit({ email: demo.email, password: demo.pwd });
                handleSubmit(() => onSubmit({ email: demo.email, password: demo.pwd }))();
              }}
              clickable size="small"
              sx={{ bgcolor: '#E8F5E9', color: '#2E7D32', fontWeight: 600 }}
            />
          ))}
        </Box>

        <Box sx={{ textAlign: 'center', mt: 3 }}>
          <Typography variant="body2" color="text.secondary">
            Don't have an account?{' '}
            <Typography component={Link} to="/register" variant="body2" sx={{ color: 'primary.main', fontWeight: 700, textDecoration: 'none' }}>
              Create one free →
            </Typography>
          </Typography>
        </Box>
      </Box>
    </AuthLayout>
  );
}
