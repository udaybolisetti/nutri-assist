import { useState, useEffect } from 'react';
import {
  Box, Grid, Typography, Card, CardContent, CardHeader, Chip, Avatar,
  Button, Table, TableHead, TableBody, TableRow, TableCell, Skeleton,
  LinearProgress, useTheme, alpha,
} from '@mui/material';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import PeopleIcon from '@mui/icons-material/People';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import EventIcon from '@mui/icons-material/Event';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import DashboardCard from '../../components/DashboardCard.jsx';
import { analyticsService } from '../../services/index.js';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../store/slices/authSlice.js';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';

export default function DietitianDashboard() {
  const user = useSelector(selectCurrentUser);
  const navigate = useNavigate();
  const theme = useTheme();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsService.getDietitianStats().then(res => setStats(res.data.data))
      .catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <Box className="fade-in">
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800 }}>Dietitian Dashboard</Typography>
        <Typography color="text.secondary">Welcome back, Dr. {user?.name?.split(' ').pop()}!</Typography>
      </Box>

      {/* Stat cards */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={6} sm={3}>
          <DashboardCard loading={loading} title="Total Clients" value={stats?.totalClients || 0} icon={<PeopleIcon />} color="#2E7D32" subtitle="Active clients" />
        </Grid>
        <Grid item xs={6} sm={3}>
          <DashboardCard loading={loading} title="Active Meal Plans" value={stats?.activeMealPlans || 0} icon={<RestaurantIcon />} color="#43A047" />
        </Grid>
        <Grid item xs={6} sm={3}>
          <DashboardCard loading={loading} title="Pending Appointments" value={stats?.pendingAppointments || 0} icon={<EventIcon />} color="#F57F17" />
        </Grid>
        <Grid item xs={6} sm={3}>
          <DashboardCard loading={loading} title="New This Week" value={stats?.newClientsThisWeek || 0} icon={<TrendingUpIcon />} color="#1565C0" />
        </Grid>
      </Grid>

      {/* Recent clients */}
      <Card>
        <CardHeader
          title="Recent Clients"
          titleTypographyProps={{ variant: 'h6', fontWeight: 700 }}
          action={<Button size="small" onClick={() => navigate('/dietitian/clients')}>View All</Button>}
        />
        <CardContent sx={{ pt: 0 }}>
          {loading ? (
            [1,2,3].map(i => <Skeleton key={i} variant="rectangular" height={56} sx={{ borderRadius: 1, mb: 1 }} />)
          ) : stats?.recentClients?.length > 0 ? (
            <Table size="small">
              <TableHead>
                <TableRow>
                  {['Client', 'Email', 'Joined', 'Actions'].map(h => (
                    <TableCell key={h} sx={{ fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', color: 'text.secondary' }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {stats.recentClients.map(client => (
                  <TableRow key={client._id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar src={client.userId?.profileImage} sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: 13 }}>
                          {client.userId?.name?.charAt(0)}
                        </Avatar>
                        <Typography variant="body2" fontWeight={600}>{client.userId?.name}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell><Typography variant="body2">{client.userId?.email}</Typography></TableCell>
                    <TableCell><Typography variant="body2" color="text.secondary">{dayjs(client.userId?.createdAt).format('DD MMM YYYY')}</Typography></TableCell>
                    <TableCell>
                      <Button size="small" variant="outlined" sx={{ borderRadius: 2 }} onClick={() => navigate(`/dietitian/clients/${client._id}`)}>View</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
              <PeopleIcon sx={{ fontSize: 40, mb: 1 }} />
              <Typography>No clients assigned yet</Typography>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
