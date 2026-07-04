import { useState, useEffect } from 'react';
import {
  Box, Grid, Typography, Card, CardContent, CardHeader, Avatar, Chip,
  Table, TableHead, TableBody, TableRow, TableCell, Skeleton, useTheme, alpha,
} from '@mui/material';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  LineChart, Line, PieChart, Pie, Cell, Legend,
} from 'recharts';
import PeopleIcon from '@mui/icons-material/People';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import DashboardCard from '../../components/DashboardCard.jsx';
import { analyticsService } from '../../services/index.js';
import dayjs from 'dayjs';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const COLORS = ['#2E7D32', '#66BB6A', '#FFA726', '#29B6F6', '#AB47BC'];

export default function AdminDashboard() {
  const theme = useTheme();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsService.getAdminStats().then(res => setData(res.data.data))
      .catch(console.error).finally(() => setLoading(false));
  }, []);

  const stats = data?.stats || {};
  const monthlyReg = (data?.monthlyRegistrations || []).map(m => ({
    month: MONTHS[m._id.month - 1],
    users: m.users,
    dietitians: m.dietitians,
    total: m.count,
  }));

  const rolePie = data ? [
    { name: 'Users', value: stats.totalUsers || 0 },
    { name: 'Dietitians', value: stats.totalDietitians || 0 },
  ] : [];

  return (
    <Box className="fade-in">
      <Typography variant="h4" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, mb: 1 }}>Admin Dashboard</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>Platform overview and analytics</Typography>

      {/* Stat cards */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={6} sm={4} md={2}>
          <DashboardCard loading={loading} title="Total Users" value={stats.totalUsers || 0} icon={<PeopleIcon />} color="#2E7D32" />
        </Grid>
        <Grid item xs={6} sm={4} md={2}>
          <DashboardCard loading={loading} title="Dietitians" value={stats.totalDietitians || 0} icon={<LocalHospitalIcon />} color="#1565C0" />
        </Grid>
        <Grid item xs={6} sm={4} md={2}>
          <DashboardCard loading={loading} title="Clients" value={stats.totalClients || 0} icon={<PeopleIcon />} color="#43A047" />
        </Grid>
        <Grid item xs={6} sm={4} md={2}>
          <DashboardCard loading={loading} title="Meal Plans" value={stats.totalMealPlans || 0} icon={<RestaurantMenuIcon />} color="#7B1FA2" />
        </Grid>
        <Grid item xs={6} sm={4} md={2}>
          <DashboardCard loading={loading} title="Appointments" value={stats.totalAppointments || 0} icon={<PeopleIcon />} color="#F57F17" />
        </Grid>
        <Grid item xs={6} sm={4} md={2}>
          <DashboardCard loading={loading} title="Pending Review" value={stats.pendingDietitians || 0} icon={<WarningAmberIcon />} color="#C62828" subtitle="Dietitians awaiting approval" />
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={2.5} sx={{ mb: 2.5 }}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardHeader title="Monthly Registrations (Last 6 Months)" titleTypographyProps={{ variant: 'h6', fontWeight: 700 }} />
            <CardContent sx={{ pt: 0 }}>
              {loading ? <Skeleton variant="rectangular" height={240} sx={{ borderRadius: 2 }} /> : (
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={monthlyReg}>
                    <CartesianGrid strokeDasharray="3 3" stroke={alpha(theme.palette.text.primary, 0.08)} />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ borderRadius: 10 }} />
                    <Legend />
                    <Bar dataKey="users" name="Users" fill="#2E7D32" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="dietitians" name="Dietitians" fill="#66BB6A" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardHeader title="User Distribution" titleTypographyProps={{ variant: 'h6', fontWeight: 700 }} />
            <CardContent sx={{ pt: 0 }}>
              {loading ? <Skeleton variant="circular" width={180} height={180} sx={{ mx: 'auto' }} /> : (
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={rolePie} cx="50%" cy="50%" outerRadius={80} dataKey="value" label>
                      {rolePie.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: 10 }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Users + Logs */}
      <Grid container spacing={2.5}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader title="Recent Registrations" titleTypographyProps={{ variant: 'h6', fontWeight: 700 }} />
            <CardContent sx={{ pt: 0 }}>
              {loading ? [1,2,3].map(i => <Skeleton key={i} height={50} sx={{ mb: 1, borderRadius: 1 }} />) : (
                (data?.recentUsers || []).map(u => (
                  <Box key={u._id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: 14 }}>{u.name?.charAt(0)}</Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2" fontWeight={700}>{u.name}</Typography>
                      <Typography variant="caption" color="text.secondary">{u.email}</Typography>
                    </Box>
                    <Chip label={u.role} size="small" color={u.role === 'admin' ? 'error' : u.role === 'dietitian' ? 'info' : 'success'} sx={{ textTransform: 'capitalize', height: 20, fontSize: '10px' }} />
                  </Box>
                ))
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader title="Recent System Logs" titleTypographyProps={{ variant: 'h6', fontWeight: 700 }} />
            <CardContent sx={{ pt: 0 }}>
              {loading ? [1,2,3].map(i => <Skeleton key={i} height={50} sx={{ mb: 1, borderRadius: 1 }} />) : (
                (data?.recentLogs || []).map(log => (
                  <Box key={log._id} sx={{ py: 0.75, borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" fontWeight={600}>{log.action}</Typography>
                      <Chip label={log.level} size="small" color={log.level === 'error' ? 'error' : log.level === 'warn' ? 'warning' : 'default'} sx={{ height: 18, fontSize: '10px' }} />
                    </Box>
                    <Typography variant="caption" color="text.secondary">{log.userEmail} • {dayjs(log.createdAt).fromNow()}</Typography>
                  </Box>
                ))
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
