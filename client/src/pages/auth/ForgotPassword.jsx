import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, TextField, Button, Typography, CircularProgress, Alert } from '@mui/material';
import EmailIcon from '@mui/icons-material/Email';
import InputAdornment from '@mui/material/InputAdornment';
import { useForm } from 'react-hook-form';
import { authService } from '../../services/index.js';
import AuthLayout from '../../layouts/AuthLayout.jsx';

export default function ForgotPassword() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [devUrl, setDevUrl] = useState('');
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async ({ email }) => {
    setLoading(true);
    try {
      const res = await authService.forgotPassword(email);
      setSent(true);
      if (res.data.devResetUrl) setDevUrl(res.data.devResetUrl);
    } catch {
      setSent(true); // Don't reveal if email exists
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Forgot Password" subtitle="Enter your email to receive a reset link">
      {sent ? (
        <Box sx={{ textAlign: 'center', py: 2 }}>
          <Typography sx={{ fontSize: 48, mb: 2 }}>📬</Typography>
          <Typography variant="h6" fontWeight={700} sx={{ color: '#fff', mb: 1 }}>Check Your Email</Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.7)', mb: 3 }}>
            If that email is registered, you'll receive a password reset link shortly.
          </Typography>
          {devUrl && (
            <Alert severity="info" sx={{ mb: 2, borderRadius: 2, textAlign: 'left' }}>
              <strong>Dev mode:</strong> <a href={devUrl} style={{ color: '#66BB6A', wordBreak: 'break-all' }}>{devUrl}</a>
            </Alert>
          )}
          <Button id="back-to-login-btn" component={Link} to="/login" variant="outlined" sx={{ borderColor: 'rgba(255,255,255,0.4)', color: '#fff' }}>
            Back to Login
          </Button>
        </Box>
      ) : (
        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <TextField
            id="forgot-email"
            fullWidth label="Email Address" type="email" margin="normal"
            InputProps={{ startAdornment: <InputAdornment position="start"><EmailIcon color="action" /></InputAdornment> }}
            {...register('email', { required: 'Email is required', pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' } })}
            error={!!errors.email} helperText={errors.email?.message}
          />
          <Button id="forgot-submit-btn" type="submit" fullWidth variant="contained" size="large" disabled={loading} sx={{ mt: 2, py: 1.5, borderRadius: 2.5 }}>
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Send Reset Link'}
          </Button>
          <Box sx={{ textAlign: 'center', mt: 2 }}>
            <Typography component={Link} to="/login" variant="body2" sx={{ color: '#66BB6A', textDecoration: 'none', fontWeight: 600 }}>← Back to Login</Typography>
          </Box>
        </Box>
      )}
    </AuthLayout>
  );
}
