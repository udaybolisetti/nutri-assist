import { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, TextField, Table, TableHead, TableBody,
  TableRow, TableCell, Avatar, Chip, Button, Select, MenuItem, FormControl,
  InputLabel, IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  Pagination, Skeleton, InputAdornment, Tooltip,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import BlockIcon from '@mui/icons-material/Block';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { userService } from '../../services/index.js';
import { useToast } from '../../hooks/useToast.jsx';
import dayjs from 'dayjs';

export default function AdminUsers() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('user');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [deleteId, setDeleteId] = useState(null);
  const LIMIT = 15;

  const loadUsers = async (p = 1, s = '', r = 'user') => {
    setLoading(true);
    try {
      const res = await userService.getAll({ page: p, limit: LIMIT, search: s, role: r, sort: '-createdAt' });
      setUsers(res.data.data);
      setTotal(res.data.total);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadUsers(); }, []);

  const handleSearch = (e) => { setSearch(e.target.value); setPage(1); loadUsers(1, e.target.value, roleFilter); };
  const handleRole = (e) => { setRoleFilter(e.target.value); setPage(1); loadUsers(1, search, e.target.value); };
  const handlePage = (_, p) => { setPage(p); loadUsers(p, search, roleFilter); };

  const handleDeactivate = async (id) => {
    try {
      await userService.delete(id);
      toast.success('User deactivated');
      loadUsers(page, search, roleFilter);
    } catch { toast.error('Failed to deactivate'); }
    setDeleteId(null);
  };

  return (
    <Box className="fade-in">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800 }}>Manage Users</Typography>
          <Typography color="text.secondary">{total} users found</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Role</InputLabel>
            <Select value={roleFilter} onChange={handleRole} label="Role" id="role-filter">
              <MenuItem value="">All</MenuItem>
              <MenuItem value="user">Users</MenuItem>
              <MenuItem value="dietitian">Dietitians</MenuItem>
              <MenuItem value="admin">Admins</MenuItem>
            </Select>
          </FormControl>
          <TextField id="user-search" size="small" placeholder="Search..." value={search} onChange={handleSearch}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon color="action" /></InputAdornment> }}
          />
        </Box>
      </Box>

      <Card>
        <CardContent sx={{ pt: 0, overflowX: 'auto' }}>
          {loading ? [1,2,3,4,5].map(i => <Skeleton key={i} height={60} sx={{ borderRadius: 1, mb: 0.5 }} />) : (
            <>
              <Table>
                <TableHead>
                  <TableRow>
                    {['User', 'Role', 'Goal', 'BMI', 'Joined', 'Status', 'Actions'].map(h => (
                      <TableCell key={h} sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', color: 'text.secondary' }}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map(u => {
                    const bmi = u.height && u.weight ? parseFloat((u.weight / ((u.height / 100) ** 2)).toFixed(1)) : null;
                    return (
                      <TableRow key={u._id} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: 12 }}>{u.name?.charAt(0)}</Avatar>
                            <Box>
                              <Typography variant="body2" fontWeight={700}>{u.name}</Typography>
                              <Typography variant="caption" color="text.secondary">{u.email}</Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip label={u.role} size="small" color={u.role === 'admin' ? 'error' : u.role === 'dietitian' ? 'info' : 'success'} sx={{ textTransform: 'capitalize', height: 20, fontSize: '10px' }} />
                        </TableCell>
                        <TableCell><Typography variant="body2" sx={{ textTransform: 'capitalize' }}>{u.goal?.replace(/_/g, ' ') || '—'}</Typography></TableCell>
                        <TableCell><Typography variant="body2">{bmi || '—'}</Typography></TableCell>
                        <TableCell><Typography variant="body2" color="text.secondary">{dayjs(u.createdAt).format('DD MMM YY')}</Typography></TableCell>
                        <TableCell>
                          <Chip label={u.isActive !== false ? 'Active' : 'Deactivated'} size="small" color={u.isActive !== false ? 'success' : 'default'} sx={{ height: 20, fontSize: '10px' }} />
                        </TableCell>
                        <TableCell>
                          {u.isActive !== false && (
                            <Tooltip title="Deactivate user">
                              <IconButton id={`deactivate-${u._id}`} size="small" color="error" onClick={() => setDeleteId(u._id)}><BlockIcon fontSize="small" /></IconButton>
                            </Tooltip>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              {total > LIMIT && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                  <Pagination count={Math.ceil(total / LIMIT)} page={page} onChange={handlePage} color="primary" />
                </Box>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)} PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle fontWeight={700}>Deactivate User?</DialogTitle>
        <DialogContent><Typography>The user will lose access to the platform. This can be reversed by re-activating.</Typography></DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button id="confirm-deactivate-btn" variant="contained" color="error" onClick={() => handleDeactivate(deleteId)} sx={{ borderRadius: 2 }}>Deactivate</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
