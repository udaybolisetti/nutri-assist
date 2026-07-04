import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Typography, Card, CardContent, Grid, Avatar, Chip, Button,
  Tabs, Tab, Divider, Alert, Skeleton, List, ListItem, ListItemText,
  Table, TableHead, TableBody, TableRow, TableCell,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { clientService, mealPlanService, progressService } from '../../services/index.js';
import dayjs from 'dayjs';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function ClientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [client, setClient] = useState(null);
  const [mealPlans, setMealPlans] = useState([]);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        const [cRes, mpRes, prRes] = await Promise.all([
          clientService.getById(id),
          mealPlanService.getAll({ clientId: id }),
          progressService.getAll({ clientId: id, limit: 30 }),
        ]);
        setClient(cRes.data.data);
        setMealPlans(mpRes.data.data);
        setProgress(prRes.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <Box sx={{ p: 3 }}><Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2, mb: 2 }} /></Box>;
  if (!client) return <Alert severity="error">Client not found</Alert>;

  const user = client.userId;
  const chartData = progress.slice().reverse().map(p => ({
    date: dayjs(p.date).format('DD MMM'),
    weight: p.weight ? parseFloat(p.weight).toFixed(1) : null,
    calories: p.caloriesConsumed || 0,
  }));

  return (
    <Box className="fade-in">
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/dietitian/clients')} sx={{ mb: 2 }}>Back to Clients</Button>

      {/* Header */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
            <Avatar src={user?.profileImage} sx={{ width: 72, height: 72, bgcolor: 'primary.main', fontSize: 30, fontWeight: 700 }}>
              {user?.name?.charAt(0)}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h5" fontWeight={800}>{user?.name}</Typography>
              <Typography color="text.secondary">{user?.email}</Typography>
              <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                {client.BMI && <Chip label={`BMI: ${client.BMI.toFixed(1)}`} size="small" color={client.BMI < 25 ? 'success' : client.BMI < 30 ? 'warning' : 'error'} />}
                {client.dailyCalories && <Chip label={`${client.dailyCalories} kcal/day`} size="small" sx={{ bgcolor: '#E8F5E9', color: '#2E7D32' }} />}
                {client.foodPreference && <Chip label={client.foodPreference} size="small" sx={{ textTransform: 'capitalize' }} />}
              </Box>
            </Box>
            <Button id="create-meal-plan-btn" variant="contained" onClick={() => navigate('/dietitian/meal-plans')} sx={{ borderRadius: 2.5 }}>
              + Create Meal Plan
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Quick stats */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { label: 'Age', value: user?.age || '—' },
          { label: 'Gender', value: user?.gender || '—' },
          { label: 'Height', value: user?.height ? `${user.height} cm` : '—' },
          { label: 'Weight', value: user?.weight ? `${user.weight} kg` : '—' },
          { label: 'Activity', value: client.activityLevel || '—' },
          { label: 'Goal', value: user?.goal?.replace(/_/g, ' ') || '—' },
        ].map(stat => (
          <Grid item xs={6} sm={4} md={2} key={stat.label}>
            <Card sx={{ textAlign: 'center', py: 1.5 }}>
              <Typography variant="h6" fontWeight={800} sx={{ textTransform: 'capitalize' }}>{stat.value}</Typography>
              <Typography variant="caption" color="text.secondary">{stat.label}</Typography>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Tabs */}
      <Card>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: '1px solid', borderColor: 'divider', px: 2 }}>
          <Tab label="Progress" />
          <Tab label="Meal Plans" />
          <Tab label="Medical Info" />
        </Tabs>
        <CardContent>
          {tab === 0 && (
            <>
              {chartData.length > 0 ? (
                <>
                  <Typography variant="subtitle1" fontWeight={700} gutterBottom>Weight Trend (Last 30 Days)</Typography>
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={chartData.filter(d => d.weight)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                      <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11 }} />
                      <Tooltip contentStyle={{ borderRadius: 10 }} />
                      <Line type="monotone" dataKey="weight" stroke="#2E7D32" strokeWidth={2.5} dot={{ r: 3 }} name="Weight (kg)" />
                    </LineChart>
                  </ResponsiveContainer>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle1" fontWeight={700} gutterBottom>Recent Logs</Typography>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        {['Date', 'Weight', 'Calories', 'Water', 'Steps', 'Adherence'].map(h => (
                          <TableCell key={h} sx={{ fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase', color: 'text.secondary' }}>{h}</TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {progress.slice(0, 10).map((p, i) => (
                        <TableRow key={i} hover>
                          <TableCell>{dayjs(p.date).format('DD MMM')}</TableCell>
                          <TableCell>{p.weight ? `${parseFloat(p.weight).toFixed(1)} kg` : '—'}</TableCell>
                          <TableCell>{p.caloriesConsumed || '—'}</TableCell>
                          <TableCell>{p.waterIntake ? `${parseFloat(p.waterIntake).toFixed(1)}L` : '—'}</TableCell>
                          <TableCell>{p.steps?.toLocaleString() || '—'}</TableCell>
                          <TableCell>{p.adherence ? <Chip label={`${p.adherence}%`} size="small" color={p.adherence >= 80 ? 'success' : 'warning'} sx={{ height: 18, fontSize: '10px' }} /> : '—'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </>
              ) : (
                <Alert severity="info">No progress data available for this client yet.</Alert>
              )}
            </>
          )}
          {tab === 1 && (
            <Box>
              {mealPlans.length === 0 ? (
                <Alert severity="info">No meal plans created for this client.</Alert>
              ) : mealPlans.map(plan => (
                <Box key={plan._id} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2, mb: 1.5 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <Box>
                      <Typography fontWeight={700}>{plan.title}</Typography>
                      <Typography variant="caption" color="text.secondary">{dayjs(plan.createdAt).format('DD MMM YYYY')}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      {plan.isActive && <Chip label="Active" size="small" color="success" sx={{ height: 20 }} />}
                      <Chip label={`${plan.totalCalories} kcal`} size="small" sx={{ height: 20, bgcolor: '#E8F5E9', color: '#2E7D32' }} />
                    </Box>
                  </Box>
                  {plan.notes && <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{plan.notes}</Typography>}
                </Box>
              ))}
            </Box>
          )}
          {tab === 2 && (
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" fontWeight={700} gutterBottom>Medical Conditions</Typography>
                {client.medicalConditions?.length > 0
                  ? client.medicalConditions.map((c, i) => <Chip key={i} label={c} sx={{ mr: 0.5, mb: 0.5 }} />)
                  : <Typography variant="body2" color="text.secondary">None reported</Typography>}
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" fontWeight={700} gutterBottom>Allergies</Typography>
                {client.allergies?.length > 0
                  ? client.allergies.map((a, i) => <Chip key={i} label={a} color="error" variant="outlined" sx={{ mr: 0.5, mb: 0.5, height: 24 }} />)
                  : <Typography variant="body2" color="text.secondary">None reported</Typography>}
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" fontWeight={700} gutterBottom>Dietitian Notes</Typography>
                <Typography variant="body2" color="text.secondary">{client.notes || 'No notes added yet.'}</Typography>
              </Grid>
            </Grid>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
