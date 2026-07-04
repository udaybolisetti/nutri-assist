import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import {
  Box, TextField, Button, InputAdornment, IconButton, MenuItem,
  Select, InputLabel, FormControl, FormHelperText, Grid,
  Stepper, Step, StepLabel, Typography, CircularProgress, Alert,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { setCredentials } from '../../store/slices/authSlice.js';
import { authService } from '../../services/index.js';
import { useToast } from '../../hooks/useToast.jsx';
import AuthLayout from '../../layouts/AuthLayout.jsx';

const steps = ['Basic Info', 'Health Details', 'Account Setup'];

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeStep, setActiveStep] = useState(0);

  const { register, handleSubmit, control, watch, trigger, formState: { errors } } = useForm({
    defaultValues: { role: 'user', gender: 'male', goal: 'maintain_weight' }
  });
  const role = watch('role');

  const nextStep = async () => {
    const fieldsPerStep = [
      ['name', 'email', 'role'],
      ['age', 'gender', 'height', 'weight', 'goal'],
      ['password'],
    ];
    const valid = await trigger(fieldsPerStep[activeStep]);
    if (valid) setActiveStep(s => s + 1);
  };

  const onSubmit = async (data) => {
    setLoading(true);
    setError('');
    try {
      const res = await authService.register(data);
      const { user, accessToken, refreshToken } = res.data;
      dispatch(setCredentials({ user, accessToken }));
      if (refreshToken) localStorage.setItem('nutri-refresh', refreshToken);
      toast.success('Account created! Welcome to Nutri-Assist 🎉');
      const dashMap = { user: '/dashboard', dietitian: '/dietitian/dashboard', admin: '/admin/dashboard' };
      navigate(dashMap[user.role] || '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
      setActiveStep(0);
    } finally {
      setLoading(false);
    }
  };

  const inputSx = { mb: 2 };

  return (
    <AuthLayout title="Create Account" subtitle="Join thousands achieving their health goals">
      <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 3, '& .MuiStepLabel-label': { color: 'rgba(255,255,255,0.6)', fontSize: '0.75rem' }, '& .MuiStepLabel-label.Mui-active': { color: '#66BB6A' }, '& .MuiStepLabel-label.Mui-completed': { color: '#4CAF50' } }}>
        {steps.map(s => <Step key={s}><StepLabel>{s}</StepLabel></Step>)}
      </Stepper>

      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {/* Step 1 */}
        {activeStep === 0 && (
          <>
            <TextField id="reg-name" fullWidth label="Full Name" sx={inputSx}
              {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Min 2 characters' } })}
              error={!!errors.name} helperText={errors.name?.message} />

            <TextField id="reg-email" fullWidth label="Email Address" type="email" sx={inputSx}
              {...register('email', { required: 'Email is required', pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' } })}
              error={!!errors.email} helperText={errors.email?.message} />

            <TextField id="reg-phone" fullWidth label="Phone Number (optional)" sx={inputSx}
              {...register('phone')} />

            <Controller name="role" control={control} render={({ field }) => (
              <FormControl fullWidth sx={inputSx} error={!!errors.role}>
                <InputLabel>I am a...</InputLabel>
                <Select {...field} label="I am a..." id="reg-role">
                  <MenuItem value="user">User (track my nutrition)</MenuItem>
                  <MenuItem value="dietitian">Dietitian (manage clients)</MenuItem>
                </Select>
              </FormControl>
            )} />

            {role === 'dietitian' && (
              <Alert severity="info" sx={{ mb: 2, borderRadius: 2, bgcolor: 'rgba(102,187,106,0.1)', color: 'rgba(255,255,255,0.8)', '& .MuiAlert-icon': { color: '#66BB6A' } }}>
                Dietitian accounts require admin approval before you can log in.
              </Alert>
            )}
          </>
        )}

        {/* Step 2 */}
        {activeStep === 1 && (
          <>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField id="reg-age" fullWidth label="Age" type="number" sx={inputSx}
                  {...register('age', { min: { value: 1, message: 'Invalid age' }, max: { value: 120, message: 'Invalid age' } })}
                  error={!!errors.age} helperText={errors.age?.message} />
              </Grid>
              <Grid item xs={6}>
                <Controller name="gender" control={control} render={({ field }) => (
                  <FormControl fullWidth sx={inputSx}>
                    <InputLabel>Gender</InputLabel>
                    <Select {...field} label="Gender" id="reg-gender">
                      <MenuItem value="male">Male</MenuItem>
                      <MenuItem value="female">Female</MenuItem>
                      <MenuItem value="other">Other</MenuItem>
                    </Select>
                  </FormControl>
                )} />
              </Grid>
              <Grid item xs={6}>
                <TextField id="reg-height" fullWidth label="Height (cm)" type="number" sx={inputSx}
                  {...register('height', { min: 50, max: 300 })}
                  error={!!errors.height} helperText={errors.height?.message} />
              </Grid>
              <Grid item xs={6}>
                <TextField id="reg-weight" fullWidth label="Weight (kg)" type="number" sx={inputSx}
                  {...register('weight', { min: 10, max: 500 })}
                  error={!!errors.weight} helperText={errors.weight?.message} />
              </Grid>
            </Grid>
            <Controller name="goal" control={control} render={({ field }) => (
              <FormControl fullWidth sx={inputSx}>
                <InputLabel>Your Goal</InputLabel>
                <Select {...field} label="Your Goal" id="reg-goal">
                  {[['lose_weight','Lose Weight'],['gain_muscle','Gain Muscle'],['maintain_weight','Maintain Weight'],['improve_health','Improve Health'],['increase_energy','Increase Energy']].map(([v,l]) => (
                    <MenuItem key={v} value={v}>{l}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            )} />
          </>
        )}

        {/* Step 3 */}
        {activeStep === 2 && (
          <TextField id="reg-password" fullWidth label="Password" type={showPassword ? 'text' : 'password'} sx={inputSx}
            InputProps={{ endAdornment: <InputAdornment position="end"><IconButton onClick={() => setShowPassword(p => !p)}>{showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}</IconButton></InputAdornment> }}
            {...register('password', { required: 'Password required', minLength: { value: 8, message: 'Min 8 characters' }, pattern: { value: /^(?=.*[A-Z])(?=.*\d)/, message: 'Must include a number and uppercase letter' } })}
            error={!!errors.password} helperText={errors.password?.message} />
        )}

        {/* Navigation */}
        <Box sx={{ display: 'flex', gap: 1.5, mt: 1 }}>
          {activeStep > 0 && (
            <Button id="reg-back-btn" variant="outlined" onClick={() => setActiveStep(s => s - 1)} sx={{ borderColor: 'rgba(255,255,255,0.3)', color: '#fff', flex: 1, borderRadius: 2.5 }}>
              Back
            </Button>
          )}
          {activeStep < steps.length - 1 ? (
            <Button id="reg-next-btn" variant="contained" onClick={nextStep} sx={{ flex: 1, borderRadius: 2.5, py: 1.5 }}>
              Continue
            </Button>
          ) : (
            <Button id="reg-submit-btn" type="submit" variant="contained" disabled={loading} sx={{ flex: 1, borderRadius: 2.5, py: 1.5 }}>
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Create Account'}
            </Button>
          )}
        </Box>

        <Box sx={{ textAlign: 'center', mt: 3 }}>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)' }}>
            Already have an account?{' '}
            <Typography component={Link} to="/login" variant="body2" sx={{ color: '#66BB6A', fontWeight: 700, textDecoration: 'none' }}>
              Sign in →
            </Typography>
          </Typography>
        </Box>
      </Box>
    </AuthLayout>
  );
}
