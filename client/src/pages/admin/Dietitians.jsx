import { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Table, TableHead, TableBody, TableRow,
  TableCell, Avatar, Chip, Button, IconButton, Skeleton, Dialog, DialogTitle,
  DialogContent, DialogActions, Tooltip, Alert,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import { userService } from '../../services/index.js';
import { useToast } from '../../hooks/useToast.jsx';
import dayjs from 'dayjs';

export default function AdminDietitians() {
  const toast = useToast();
  const [dietitians, setDietitians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [approveDialog, setApproveDialog] = useState(null);

  const loadDietitians = async () => {
    setLoading(true);
    try {
      const res = await userService.getAll({ role: 'dietitian', limit: 50 });
      setDietitians(res.data.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadDietitians(); }, []);

  const handleApprove = async (id, isApproved) => {
    try {
      await userService.approve(id, isApproved);
      toast.success(isApproved ? 'Dietitian approved! They can now log in.' : 'Dietitian rejected.');
      loadDietitians();
    } catch { toast.error('Action failed'); }
    setApproveDialog(null);
  };

  const pending = dietitians.filter(d => !d.isApproved);
  const approved = dietitians.filter(d => d.isApproved);

  return (
    <Box className="fade-in">
      <Typography variant="h4" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, mb: 1 }}>Manage Dietitians</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>{dietitians.length} dietitians total • {pending.length} pending approval</Typography>

      {pending.length > 0 && (
        <Alert severity="warning" sx={{ mb: 3, borderRadius: 3 }}>
          <strong>{pending.length} dietitian(s)</strong> are waiting for your approval to access the platform.
        </Alert>
      )}

      <Card>
        <CardContent sx={{ pt: 0, overflowX: 'auto' }}>
          {loading ? [1,2,3].map(i => <Skeleton key={i} height={60} sx={{ borderRadius: 1, mb: 0.5 }} />) : (
            <Table>
              <TableHead>
                <TableRow>
                  {['Dietitian', 'Phone', 'Joined', 'Status', 'Actions'].map(h => (
                    <TableCell key={h} sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', color: 'text.secondary' }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {[...pending, ...approved].map(d => (
                  <TableRow key={d._id} hover sx={{ bgcolor: !d.isApproved ? 'rgba(255,152,0,0.04)' : 'inherit' }}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar sx={{ width: 36, height: 36, bgcolor: 'info.main', fontSize: 14 }}>{d.name?.charAt(0)}</Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight={700}>{d.name}</Typography>
                          <Typography variant="caption" color="text.secondary">{d.email}</Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell><Typography variant="body2">{d.phone || '—'}</Typography></TableCell>
                    <TableCell><Typography variant="body2" color="text.secondary">{dayjs(d.createdAt).format('DD MMM YYYY')}</Typography></TableCell>
                    <TableCell>
                      <Chip
                        label={d.isApproved ? 'Approved' : 'Pending'}
                        size="small"
                        color={d.isApproved ? 'success' : 'warning'}
                        sx={{ height: 20, fontSize: '10px' }}
                      />
                    </TableCell>
                    <TableCell>
                      {!d.isApproved ? (
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                          <Tooltip title="Approve"><IconButton id={`approve-${d._id}`} size="small" color="success" onClick={() => setApproveDialog({ id: d._id, action: true, name: d.name })}><CheckCircleIcon fontSize="small" /></IconButton></Tooltip>
                          <Tooltip title="Reject"><IconButton id={`reject-${d._id}`} size="small" color="error" onClick={() => setApproveDialog({ id: d._id, action: false, name: d.name })}><CancelIcon fontSize="small" /></IconButton></Tooltip>
                        </Box>
                      ) : (
                        <Tooltip title="Revoke approval">
                          <IconButton size="small" color="warning" onClick={() => setApproveDialog({ id: d._id, action: false, name: d.name })}><CancelIcon fontSize="small" /></IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!approveDialog} onClose={() => setApproveDialog(null)} PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle fontWeight={700}>{approveDialog?.action ? 'Approve' : 'Reject'} Dietitian?</DialogTitle>
        <DialogContent>
          <Typography>{approveDialog?.action
            ? `Dr. ${approveDialog?.name} will be approved and can log in immediately.`
            : `Dr. ${approveDialog?.name}'s access will be revoked.`}</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setApproveDialog(null)}>Cancel</Button>
          <Button id="confirm-approval-btn" variant="contained" color={approveDialog?.action ? 'success' : 'error'} onClick={() => handleApprove(approveDialog.id, approveDialog.action)} sx={{ borderRadius: 2 }}>
            {approveDialog?.action ? 'Approve' : 'Reject'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
