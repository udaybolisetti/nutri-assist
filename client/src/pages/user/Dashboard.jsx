import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Box, Grid, Typography, Card, CardContent, CardHeader, Chip, Avatar, Button,
  LinearProgress, Tooltip, Skeleton, Divider, useTheme, alpha,
} from '@mui/material';
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip as RechartTooltip, PieChart, Pie, Cell, Legend,
} from 'recharts';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import OpacityIcon from '@mui/icons-material/Opacity';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import MonitorWeightIcon from '@mui/icons-material/MonitorWeight';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import AddIcon from '@mui/icons-material/Add';
import DashboardCard from '../../components/DashboardCard.jsx';
import { progressService, mealPlanService, nutritionService } from '../../services/index.js';
import { selectCurrentUser } from '../../store/slices/authSlice.js';
import dayjs from 'dayjs';

const MACRO_COLORS = ['#2E7D32', '#66BB6A', '#FFA726', '#29B6F6'];

export default function UserDashboard() {
  const user = useSelector(selectCurrentUser);
  const navigate = useNavigate();
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [todayMealPlan, setTodayMealPlan] = useState(null);
  const [bmrData, setBmrData] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [summaryRes, mealRes] = await Promise.all([
          progressService.getSummary(),
          mealPlanService.getToday(),
        ]);
        setSummary(summaryRes.data.data);
        setTodayMealPlan(mealRes.data.data);

        if (user?.height && user?.weight && user?.age && user?.gender) {
          const bmrRes = await nutritionService.calculateBMR({
            weight: user.weight, height: user.height, age: user.age, gender: user.gender, goal: user.goal,
          });
          setBmrData(bmrRes.data.data);
        }
      } catch (err) {
        console.error('Dashboard load error:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const today = summary?.today;
  const weeklyData = summary?.weekly || [];
  const client = summary?.client;

  const calorieGoal = client?.dailyCalories || bmrData?.dailyCalories || 2000;
  const caloriesConsumed = today?.caloriesConsumed || 0;
  const waterConsumed = today?.waterIntake || 0;
  const caloriePercent = Math.min((caloriesConsumed / calorieGoal) * 100, 100);

  // Chart data
  const weeklyChartData = weeklyData.map(p => ({
    date: dayjs(p.date).format('DD MMM'),
    calories: p.caloriesConsumed || 0,
    water: p.waterIntake || 0,
    weight: p.weight ? parseFloat(p.weight.toFixed(1)) : null,
  }));

  const macroData = today
    ? [
        { name: 'Protein', value: today.proteinConsumed || 0, color: '#2E7D32' },
        { name: 'Carbs', value: today.carbsConsumed || 0, color: '#66BB6A' },
        { name: 'Fat', value: today.fatConsumed || 0, color: '#FFA726' },
      ].filter(d => d.value > 0)
    : [];

  const bmi = bmrData?.bmi || (user?.height && user?.weight
    ? parseFloat((user.weight / ((user.height / 100) ** 2)).toFixed(1)) : null);
  const bmiCategory = bmrData?.bmiCategory || (bmi ? (bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese') : '—');
  const bmiColor = { Underweight: '#29B6F6', Normal: '#2E7D32', Overweight: '#FFA726', Obese: '#f44336' }[bmiCategory] || '#2E7D32';

  return (
    <Box className="fade-in">
      {/* ── Header ── */}
      <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800 }}>
            Good {dayjs().hour() < 12 ? 'Morning' : dayjs().hour() < 18 ? 'Afternoon' : 'Evening'}, {user?.name?.split(' ')[0]}! 👋
          </Typography>
          <Typography color="text.secondary">{dayjs().format('dddd, DD MMMM YYYY')}</Typography>
        </Box>
        <Button id="log-progress-btn" variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/progress')} sx={{ borderRadius: 2.5 }}>
          Log Today's Progress
        </Button>
      </Box>

      {/* ── Stat Cards ── */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={6} sm={3}>
          <DashboardCard loading={loading} title="Calories Today" value={caloriesConsumed} subtitle={`of ${calorieGoal} kcal`} icon={<LocalFireDepartmentIcon />} color="#F4511E" trend={caloriesConsumed > calorieGoal ? 'up' : 'down'} trendValue={`${Math.round(caloriePercent)}%`} />
        </Grid>
        <Grid item xs={6} sm={3}>
          <DashboardCard loading={loading} title="Water Intake" value={`${waterConsumed.toFixed(1)}L`} subtitle="goal: 2.5L" icon={<OpacityIcon />} color="#1565C0" trend={waterConsumed >= 2.5 ? 'up' : 'down'} trendValue={waterConsumed >= 2.5 ? 'On Track' : 'Drink More'} />
        </Grid>
        <Grid item xs={6} sm={3}>
          <DashboardCard loading={loading} title="BMI" value={bmi || '—'} subtitle={bmiCategory} icon={<MonitorWeightIcon />} color={bmiColor} />
        </Grid>
        <Grid item xs={6} sm={3}>
          <DashboardCard loading={loading} title="Steps Today" value={today?.steps?.toLocaleString() || '—'} subtitle="Goal: 10,000" icon={<FitnessCenterIcon />} color="#7B1FA2" trend={today?.steps >= 10000 ? 'up' : 'down'} trendValue={today?.steps ? `${Math.round((today.steps / 10000) * 100)}%` : null} />
        </Grid>
      </Grid>

      {/* ── Calorie Progress ── */}
      <Grid container spacing={2.5} sx={{ mb: 2.5 }}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardHeader title="Weekly Calorie & Water Intake" titleTypographyProps={{ variant: 'h6', fontWeight: 700 }} />
            <CardContent sx={{ pt: 0 }}>
              {loading ? <Skeleton variant="rectangular" height={240} sx={{ borderRadius: 2 }} /> : (
                weeklyChartData.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
                    <Typography>No data yet. Start logging your progress!</Typography>
                    <Button variant="outlined" sx={{ mt: 2 }} onClick={() => navigate('/progress')}>Log Progress</Button>
                  </Box>
                ) : (
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={weeklyChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke={alpha(theme.palette.text.primary, 0.08)} />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke={theme.palette.text.disabled} />
                      <YAxis tick={{ fontSize: 11 }} stroke={theme.palette.text.disabled} />
                      <RechartTooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }} />
                      <Legend />
                      <Bar dataKey="calories" name="Calories" fill="#2E7D32" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="water" name="Water (L)" fill="#66BB6A" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardHeader title="Today's Macros" titleTypographyProps={{ variant: 'h6', fontWeight: 700 }} />
            <CardContent sx={{ pt: 0 }}>
              {loading ? <Skeleton variant="circular" width={180} height={180} sx={{ mx: 'auto' }} /> : (
                macroData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={macroData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                        {macroData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <RechartTooltip formatter={(v) => [`${v}g`]} contentStyle={{ borderRadius: 10 }} />
                      <Legend formatter={(v) => <span style={{ fontSize: 12 }}>{v}</span>} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
                    <Typography variant="body2">Log meals to see macro breakdown</Typography>
                  </Box>
                )
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* ── Weight Trend + Today's Meal Plan ── */}
      <Grid container spacing={2.5}>
        <Grid item xs={12} md={7}>
          <Card>
            <CardHeader title="Weight Progress" titleTypographyProps={{ variant: 'h6', fontWeight: 700 }} />
            <CardContent sx={{ pt: 0 }}>
              {loading ? <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} /> : (
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={weeklyChartData.filter(d => d.weight)}>
                    <CartesianGrid strokeDasharray="3 3" stroke={alpha(theme.palette.text.primary, 0.08)} />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke={theme.palette.text.disabled} />
                    <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11 }} stroke={theme.palette.text.disabled} />
                    <RechartTooltip formatter={(v) => [`${v} kg`]} contentStyle={{ borderRadius: 10 }} />
                    <Line type="monotone" dataKey="weight" stroke="#2E7D32" strokeWidth={2.5} dot={{ fill: '#2E7D32', r: 4 }} activeDot={{ r: 6 }} name="Weight (kg)" />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={5}>
          <Card sx={{ height: '100%' }}>
            <CardHeader
              title="Today's Meal Plan"
              titleTypographyProps={{ variant: 'h6', fontWeight: 700 }}
              action={<Button size="small" onClick={() => navigate('/meal-plans')}>View All</Button>}
            />
            <CardContent sx={{ pt: 0 }}>
              {loading ? <Skeleton variant="rectangular" height={180} sx={{ borderRadius: 2 }} /> : (
                todayMealPlan ? (
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700} color="primary" gutterBottom>{todayMealPlan.title}</Typography>
                    {[['Breakfast 🌅', todayMealPlan.breakfast], ['Lunch 🍽️', todayMealPlan.lunch], ['Snacks 🍎', todayMealPlan.snacks], ['Dinner 🌙', todayMealPlan.dinner]].map(([label, items]) => (
                      items?.length > 0 && (
                        <Box key={label} sx={{ mb: 1.5 }}>
                          <Typography variant="caption" fontWeight={700} color="text.secondary">{label}</Typography>
                          {items.map((item, i) => (
                            <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.25 }}>
                              <Typography variant="body2">{item.foodName}</Typography>
                              <Chip label={`${item.calories || 0} kcal`} size="small" sx={{ height: 18, fontSize: '10px', bgcolor: '#E8F5E9', color: '#2E7D32' }} />
                            </Box>
                          ))}
                        </Box>
                      )
                    ))}
                    <Divider sx={{ my: 1 }} />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="caption" color="text.secondary">Total</Typography>
                      <Typography variant="caption" fontWeight={700} color="primary">{todayMealPlan.totalCalories} kcal</Typography>
                    </Box>
                  </Box>
                ) : (
                  <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
                    <RestaurantIcon sx={{ fontSize: 40, mb: 1, color: 'text.disabled' }} />
                    <Typography variant="body2">No meal plan assigned yet</Typography>
                    <Typography variant="caption">Contact your dietitian</Typography>
                  </Box>
                )
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
