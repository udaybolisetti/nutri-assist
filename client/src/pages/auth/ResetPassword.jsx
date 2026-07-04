import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Box, TextField, Button, Typography, CircularProgress, Alert, InputAdornment, IconButton } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { useForm } from 'react-hook-form';
import { authService } from '../../services/index.js';
import { useToast } from '../../hooks/useToast.jsx';
import AuthLayout from '../../layouts/AuthLayout.jsx';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async ({ password }) => {
    setLoading(true);
    setError('');
    try {
      await authService.resetPassword(token, password);
      toast.success('Password reset successful! Please log in.');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed. The link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Reset Password" subtitle="Enter your new password below">
      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}
        <TextField
          id="reset-password"
          fullWidth label="New Password" type={showPassword ? 'text' : 'password'} margin="normal"
          InputProps={{ endAdornment: <InputAdornment position="end"><IconButton onClick={() => setShowPassword(p => !p)}>{showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}</IconButton></InputAdornment> }}
          {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'Min 8 characters' }, pattern: { value: /^(?=.*[A-Z])(?=.*\d)/, message: 'Must have uppercase + number' } })}
          error={!!errors.password} helperText={errors.password?.message}
        />
        <Button id="reset-submit-btn" type="submit" fullWidth variant="contained" size="large" disabled={loading} sx={{ mt: 2, py: 1.5, borderRadius: 2.5 }}>
          {loading ? <CircularProgress size={24} color="inherit" /> : 'Reset Password'}
        </Button>
        <Box sx={{ textAlign: 'center', mt: 2 }}>
          <Typography component={Link} to="/login" variant="body2" sx={{ color: '#66BB6A', textDecoration: 'none', fontWeight: 600 }}>← Back to Login</Typography>
        </Box>
      </Box>
    </AuthLayout>
  );
}
