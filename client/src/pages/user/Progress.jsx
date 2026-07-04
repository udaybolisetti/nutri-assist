import { useState, useEffect } from 'react';
import {
  Box, Grid, Typography, Card, CardContent, CardHeader, TextField, Button,
  Slider, Chip, Alert, CircularProgress, Divider, Skeleton,
  useTheme, alpha,
} from '@mui/material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RT, Legend, ResponsiveContainer as RC } from 'recharts';
import { useForm, Controller } from 'react-hook-form';
import { progressService } from '../../services/index.js';
import { useToast } from '../../hooks/useToast.jsx';
import dayjs from 'dayjs';
import AddIcon from '@mui/icons-material/Add';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

export default function Progress() {
  const theme = useTheme();
  const toast = useToast();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [logged, setLogged] = useState(false);

  const { register, handleSubmit, control, setValue, watch, formState: { errors } } = useForm({
    defaultValues: { waterIntake: 2, adherence: 80 }
  });

  const waterValue = watch('waterIntake') || 2;

  useEffect(() => {
    progressService.getSummary().then(res => {
      setSummary(res.data.data);
      // Pre-fill with today's data if exists
      const today = res.data.data?.today;
      if (today) {
        if (today.weight) setValue('weight', today.weight);
        if (today.waterIntake) setValue('waterIntake', today.waterIntake);
        if (today.caloriesConsumed) setValue('caloriesConsumed', today.caloriesConsumed);
        if (today.proteinConsumed) setValue('proteinConsumed', today.proteinConsumed);
        if (today.steps) setValue('steps', today.steps);
        if (today.adherence) setValue('adherence', today.adherence);
        if (today.notes) setValue('notes', today.notes);
        setLogged(!!today._id);
      }
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await progressService.log(data);
      toast.success('Progress logged successfully! 💪');
      setLogged(true);
      // Refresh summary
      const res = await progressService.getSummary();
      setSummary(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to log progress');
    } finally {
      setSubmitting(false);
    }
  };

  const weekly = summary?.weekly || [];
  const chartData = weekly.map(p => ({
    date: dayjs(p.date).format('DD MMM'),
    weight: p.weight ? parseFloat(p.weight.toFixed(1)) : null,
    water: p.waterIntake || 0,
    calories: p.caloriesConsumed || 0,
  }));

  return (
    <Box className="fade-in">
      <Typography variant="h4" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, mb: 1 }}>Progress Tracker</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>Log your daily measurements and track your journey</Typography>

      <Grid container spacing={3}>
        {/* ── Log Form ── */}
        <Grid item xs={12} md={5}>
          <Card>
            <CardHeader
              title={logged ? '✅ Today Logged' : "📝 Log Today's Progress"}
              subheader={dayjs().format('dddd, DD MMMM YYYY')}
              titleTypographyProps={{ variant: 'h6', fontWeight: 700 }}
              action={logged && <Chip label="Updated" color="success" size="small" />}
            />
            <CardContent>
              {logged && (
                <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }}>
                  Today's progress is logged. You can update it below.
                </Alert>
              )}
              <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <TextField id="progress-weight" fullWidth label="Weight (kg)" type="number" size="small"
                      inputProps={{ step: 0.1, min: 10, max: 500 }}
                      {...register('weight', { min: 10, max: 500 })}
                      error={!!errors.weight} helperText={errors.weight?.message} />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField id="progress-calories" fullWidth label="Calories (kcal)" type="number" size="small"
                      inputProps={{ min: 0 }}
                      {...register('caloriesConsumed', { min: 0 })} />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField id="progress-protein" fullWidth label="Protein (g)" type="number" size="small"
                      inputProps={{ min: 0 }}
                      {...register('proteinConsumed', { min: 0 })} />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField id="progress-steps" fullWidth label="Steps" type="number" size="small"
                      inputProps={{ min: 0 }}
                      {...register('steps', { min: 0 })} />
                  </Grid>

                  <Grid item xs={12}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="body2" fontWeight={600}>Water Intake</Typography>
                      <Typography variant="body2" color="primary" fontWeight={700}>{parseFloat(waterValue).toFixed(1)} L</Typography>
                    </Box>
                    <Controller name="waterIntake" control={control} render={({ field }) => (
                      <Slider id="water-slider" {...field} onChange={(_, v) => field.onChange(v)} min={0} max={6} step={0.1}
                        marks={[{ value: 0, label: '0L' }, { value: 2.5, label: '2.5L' }, { value: 6, label: '6L' }]}
                        valueLabelDisplay="auto" valueLabelFormat={v => `${v}L`}
                      />
                    )} />
                  </Grid>

                  <Grid item xs={12}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="body2" fontWeight={600}>Plan Adherence</Typography>
                      <Typography variant="body2" color="primary" fontWeight={700}>{watch('adherence')}%</Typography>
                    </Box>
                    <Controller name="adherence" control={control} render={({ field }) => (
                      <Slider {...field} onChange={(_, v) => field.onChange(v)} min={0} max={100} step={5}
                        marks={[{ value: 0, label: '0%' }, { value: 50, label: '50%' }, { value: 100, label: '100%' }]}
                        valueLabelDisplay="auto" valueLabelFormat={v => `${v}%`}
                        sx={{ '& .MuiSlider-thumb': { bgcolor: watch('adherence') >= 80 ? 'success.main' : watch('adherence') >= 50 ? 'warning.main' : 'error.main' } }}
                      />
                    )} />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField id="progress-exercise" fullWidth label="Exercise (optional)" size="small" placeholder="e.g., 30 min jogging"
                      {...register('exercise')} />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField id="progress-notes" fullWidth label="Notes" size="small" multiline rows={2}
                      placeholder="How are you feeling today?"
                      {...register('notes')} />
                  </Grid>
                </Grid>

                <Button id="log-progress-submit-btn" type="submit" fullWidth variant="contained" disabled={submitting}
                  startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : (logged ? <CheckCircleIcon /> : <AddIcon />)}
                  sx={{ mt: 2, py: 1.2, borderRadius: 2.5 }}>
                  {submitting ? 'Saving...' : logged ? 'Update Progress' : 'Log Progress'}
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* ── Charts ── */}
        <Grid item xs={12} md={7}>
          <Card sx={{ mb: 2.5 }}>
            <CardHeader title="Weight Trend" titleTypographyProps={{ variant: 'h6', fontWeight: 700 }} />
            <CardContent sx={{ pt: 0 }}>
              {loading ? <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} /> : (
                <RC width="100%" height={200}>
                  <LineChart data={chartData.filter(d => d.weight)}>
                    <CartesianGrid strokeDasharray="3 3" stroke={alpha(theme.palette.text.primary, 0.08)} />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11 }} />
                    <RT formatter={(v) => [`${v} kg`]} contentStyle={{ borderRadius: 10 }} />
                    <Line type="monotone" dataKey="weight" stroke="#2E7D32" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Weight (kg)" />
                  </LineChart>
                </RC>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="Daily Calorie Intake" titleTypographyProps={{ variant: 'h6', fontWeight: 700 }} />
            <CardContent sx={{ pt: 0 }}>
              {loading ? <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} /> : (
                <RC width="100%" height={200}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={alpha(theme.palette.text.primary, 0.08)} />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <RT contentStyle={{ borderRadius: 10 }} />
                    <Line type="monotone" dataKey="calories" stroke="#43A047" strokeWidth={2.5} dot={{ r: 3 }} name="Calories" />
                    <Line type="monotone" dataKey="water" stroke="#1565C0" strokeWidth={2} dot={{ r: 3 }} strokeDasharray="4 2" name="Water (L)" />
                  </LineChart>
                </RC>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
