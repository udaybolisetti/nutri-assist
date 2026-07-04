import { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Grid, Avatar, Button, TextField,
  InputAdornment, Chip, Table, TableHead, TableBody, TableRow, TableCell,
  Skeleton, Pagination,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { clientService } from '../../services/index.js';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';

export default function DietitianClients() {
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const LIMIT = 10;

  const loadClients = async (p = 1, s = '') => {
    setLoading(true);
    try {
      const res = await clientService.getAll({ page: p, limit: LIMIT, search: s });
      setClients(res.data.data);
      setTotal(res.data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadClients(); }, []);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
    loadClients(1, e.target.value);
  };

  const bmiBadgeColor = (bmi) => {
    if (!bmi) return 'default';
    if (bmi < 18.5) return 'info';
    if (bmi < 25) return 'success';
    if (bmi < 30) return 'warning';
    return 'error';
  };

  return (
    <Box className="fade-in">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800 }}>My Clients</Typography>
          <Typography color="text.secondary">{total} clients assigned to you</Typography>
        </Box>
        <TextField
          id="client-search"
          size="small" placeholder="Search clients..." value={search} onChange={handleSearch}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon color="action" /></InputAdornment> }}
          sx={{ minWidth: 220 }}
        />
      </Box>

      <Card>
        <CardContent sx={{ pt: 0 }}>
          {loading ? (
            [1,2,3,4,5].map(i => <Skeleton key={i} variant="rectangular" height={60} sx={{ borderRadius: 1, mb: 1, mt: i === 1 ? 0 : 0 }} />)
          ) : clients.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
              <Typography>No clients found</Typography>
            </Box>
          ) : (
            <>
              <Table>
                <TableHead>
                  <TableRow>
                    {['Client', 'Goal', 'BMI', 'Food Preference', 'Activity', 'Cal. Goal', 'Joined', 'Actions'].map(h => (
                      <TableCell key={h} sx={{ fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', color: 'text.secondary' }}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {clients.map(client => (
                    <TableRow key={client._id} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Avatar src={client.userId?.profileImage} sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: 14 }}>
                            {client.userId?.name?.charAt(0)}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight={700}>{client.userId?.name}</Typography>
                            <Typography variant="caption" color="text.secondary">{client.userId?.email}</Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip label={client.userId?.goal?.replace(/_/g, ' ') || '—'} size="small" sx={{ height: 20, fontSize: '10px', textTransform: 'capitalize' }} />
                      </TableCell>
                      <TableCell>
                        <Chip label={client.BMI ? client.BMI.toFixed(1) : '—'} size="small" color={bmiBadgeColor(client.BMI)} sx={{ height: 20, fontSize: '10px' }} />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>{client.foodPreference?.replace('-', ' ') || '—'}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>{client.activityLevel || '—'}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{client.dailyCalories ? `${client.dailyCalories} kcal` : '—'}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">{dayjs(client.createdAt).format('DD MMM YY')}</Typography>
                      </TableCell>
                      <TableCell>
                        <Button id={`view-client-${client._id}`} size="small" variant="outlined" startIcon={<VisibilityIcon sx={{ fontSize: 14 }} />} sx={{ borderRadius: 2 }}
                          onClick={() => navigate(`/dietitian/clients/${client._id}`)}>
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {total > LIMIT && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                  <Pagination count={Math.ceil(total / LIMIT)} page={page} onChange={(_, p) => { setPage(p); loadClients(p, search); }} color="primary" />
                </Box>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
