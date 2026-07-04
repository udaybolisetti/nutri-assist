import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Grid, Typography, Card, CardContent, TextField, Button, Avatar,
  MenuItem, Select, InputLabel, FormControl, Divider, CircularProgress,
  Chip, Alert, IconButton, Tooltip,
} from '@mui/material';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import SaveIcon from '@mui/icons-material/Save';
import LockIcon from '@mui/icons-material/Lock';
import { useForm, Controller } from 'react-hook-form';
import { userService, clientService, nutritionService } from '../../services/index.js';
import { selectCurrentUser, updateUser } from '../../store/slices/authSlice.js';
import { useToast } from '../../hooks/useToast.jsx';

export default function Profile() {
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [pwLoading, setPwLoading] = useState(false);
  const [bmrData, setBmrData] = useState(null);

  const { register, handleSubmit, control, watch, formState: { errors } } = useForm({
    defaultValues: {
      name: user?.name, email: user?.email, phone: user?.phone, age: user?.age,
      gender: user?.gender, height: user?.height, weight: user?.weight, goal: user?.goal,
    }
  });

  const { register: regPw, handleSubmit: handlePwSubmit, formState: { errors: pwErrors }, reset: resetPw } = useForm();

  const height = watch('height');
  const weight = watch('weight');
  const bmi = (height && weight) ? parseFloat((weight / ((height / 100) ** 2)).toFixed(1)) : null;
  const bmiCategory = bmi ? (bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese') : null;
  const bmiColor = { Underweight: 'info', Normal: 'success', Overweight: 'warning', Obese: 'error' }[bmiCategory] || 'default';

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      let res;
      if (imageFile) {
        const formData = new FormData();
        Object.entries(data).forEach(([k, v]) => v !== undefined && formData.append(k, v));
        formData.append('profileImage', imageFile);
        res = await userService.updateWithImage(user._id, formData);
      } else {
        res = await userService.update(user._id, data);
      }
      dispatch(updateUser(res.data.data));
      toast.success('Profile updated successfully! ✅');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const onPasswordChange = async (data) => {
    setPwLoading(true);
    try {
      await userService.updatePassword(user._id, data);
      toast.success('Password changed successfully!');
      resetPw();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed');
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <Box className="fade-in">
      <Typography variant="h4" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, mb: 3 }}>My Profile</Typography>

      <Grid container spacing={3}>
        {/* ── Avatar ── */}
        <Grid item xs={12} md={3}>
          <Card sx={{ textAlign: 'center', p: 2 }}>
            <Box sx={{ position: 'relative', display: 'inline-block', mb: 2 }}>
              <Avatar
                src={imagePreview || (user?.profileImage && `/uploads/${user.profileImage.replace('/uploads/', '')}`)}
                sx={{ width: 100, height: 100, mx: 'auto', fontSize: 40, fontWeight: 700, bgcolor: 'primary.main', border: '4px solid', borderColor: 'primary.light' }}
              >
                {user?.name?.charAt(0)}
              </Avatar>
              <Tooltip title="Change photo">
                <IconButton
                  component="label"
                  id="upload-photo-btn"
                  sx={{ position: 'absolute', bottom: 0, right: 0, bgcolor: 'primary.main', color: '#fff', width: 32, height: 32, '&:hover': { bgcolor: 'primary.dark' } }}
                >
                  <PhotoCameraIcon sx={{ fontSize: 16 }} />
                  <input type="file" hidden accept="image/*" onChange={handleImageChange} />
                </IconButton>
              </Tooltip>
            </Box>
            <Typography variant="h6" fontWeight={700}>{user?.name}</Typography>
            <Chip label={user?.role} color="success" size="small" sx={{ textTransform: 'capitalize', mb: 1 }} />
            <Typography variant="caption" display="block" color="text.secondary">{user?.email}</Typography>

            {bmi && (
              <Box sx={{ mt: 2, p: 1.5, borderRadius: 2, bgcolor: 'action.hover' }}>
                <Typography variant="h5" fontWeight={800} sx={{ color: `${bmiColor}.main` }}>{bmi}</Typography>
                <Chip label={bmiCategory} color={bmiColor} size="small" />
                <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 0.5 }}>Body Mass Index</Typography>
              </Box>
            )}
          </Card>
        </Grid>

        {/* ── Profile Form ── */}
        <Grid item xs={12} md={9}>
          <Card sx={{ mb: 2.5 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} gutterBottom>Personal Information</Typography>
              <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField id="profile-name" fullWidth label="Full Name" size="small"
                      {...register('name', { required: 'Name required' })} error={!!errors.name} helperText={errors.name?.message} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField id="profile-email" fullWidth label="Email" type="email" size="small"
                      {...register('email', { required: 'Email required' })} error={!!errors.email} helperText={errors.email?.message} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField id="profile-phone" fullWidth label="Phone" size="small" {...register('phone')} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField id="profile-age" fullWidth label="Age" type="number" size="small" {...register('age', { min: 1, max: 120 })} />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Controller name="gender" control={control} render={({ field }) => (
                      <FormControl fullWidth size="small">
                        <InputLabel>Gender</InputLabel>
                        <Select {...field} label="Gender" id="profile-gender">
                          <MenuItem value="male">Male</MenuItem>
                          <MenuItem value="female">Female</MenuItem>
                          <MenuItem value="other">Other</MenuItem>
                        </Select>
                      </FormControl>
                    )} />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField id="profile-height" fullWidth label="Height (cm)" type="number" size="small" {...register('height', { min: 50, max: 300 })} />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField id="profile-weight" fullWidth label="Weight (kg)" type="number" size="small" inputProps={{ step: 0.1 }} {...register('weight', { min: 10, max: 500 })} />
                  </Grid>
                  <Grid item xs={12}>
                    <Controller name="goal" control={control} render={({ field }) => (
                      <FormControl fullWidth size="small">
                        <InputLabel>Fitness Goal</InputLabel>
                        <Select {...field} label="Fitness Goal" id="profile-goal">
                          {[['lose_weight','Lose Weight'],['gain_muscle','Gain Muscle'],['maintain_weight','Maintain Weight'],['improve_health','Improve Health'],['increase_energy','Increase Energy']].map(([v,l]) => (
                            <MenuItem key={v} value={v}>{l}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    )} />
                  </Grid>
                </Grid>
                <Button id="save-profile-btn" type="submit" variant="contained" startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />} disabled={loading} sx={{ mt: 2, borderRadius: 2.5 }}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </Button>
              </Box>
            </CardContent>
          </Card>

          {/* ── Change Password ── */}
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <LockIcon color="primary" />
                <Typography variant="h6" fontWeight={700}>Change Password</Typography>
              </Box>
              <Box component="form" onSubmit={handlePwSubmit(onPasswordChange)} noValidate>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={4}>
                    <TextField id="current-password" fullWidth label="Current Password" type="password" size="small"
                      {...regPw('currentPassword', { required: 'Required' })} error={!!pwErrors.currentPassword} helperText={pwErrors.currentPassword?.message} />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField id="new-password" fullWidth label="New Password" type="password" size="small"
                      {...regPw('newPassword', { required: 'Required', minLength: { value: 8, message: 'Min 8 chars' } })} error={!!pwErrors.newPassword} helperText={pwErrors.newPassword?.message} />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Button id="change-password-btn" type="submit" variant="outlined" fullWidth disabled={pwLoading} sx={{ height: '40px', borderRadius: 2.5 }}>
                      {pwLoading ? <CircularProgress size={16} /> : 'Update Password'}
                    </Button>
                  </Grid>
                </Grid>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
