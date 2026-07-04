import { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Table, TableHead, TableBody, TableRow, TableCell,
  Chip, FormControl, InputLabel, Select, MenuItem, Skeleton, Pagination, Alert,
} from '@mui/material';
import { analyticsService } from '../../services/index.js';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
dayjs.extend(relativeTime);

const levelColor = { info: 'default', warn: 'warning', error: 'error', critical: 'error' };

export default function AdminLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [levelFilter, setLevelFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const LIMIT = 20;

  const loadLogs = async (p = 1, level = '') => {
    setLoading(true);
    try {
      const res = await analyticsService.getLogs({ page: p, limit: LIMIT, level: level || undefined });
      setLogs(res.data.data);
      setTotal(res.data.total);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadLogs(); }, []);

  return (
    <Box className="fade-in">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800 }}>System Logs</Typography>
          <Typography color="text.secondary">{total} log entries</Typography>
        </Box>
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel>Level</InputLabel>
          <Select value={levelFilter} onChange={(e) => { setLevelFilter(e.target.value); loadLogs(1, e.target.value); }} label="Level" id="log-level-filter">
            <MenuItem value="">All Levels</MenuItem>
            <MenuItem value="info">Info</MenuItem>
            <MenuItem value="warn">Warning</MenuItem>
            <MenuItem value="error">Error</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <Card>
        <CardContent sx={{ pt: 0, overflowX: 'auto' }}>
          {loading ? [1,2,3,4,5].map(i => <Skeleton key={i} height={52} sx={{ borderRadius: 1, mb: 0.5 }} />) : logs.length === 0 ? (
            <Alert severity="info" sx={{ borderRadius: 2 }}>No logs found for the selected filter.</Alert>
          ) : (
            <>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    {['Action', 'User', 'Level', 'Status', 'IP', 'Time'].map(h => (
                      <TableCell key={h} sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', color: 'text.secondary' }}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {logs.map(log => (
                    <TableRow key={log._id} hover>
                      <TableCell><Typography variant="body2" fontWeight={600}>{log.action}</Typography></TableCell>
                      <TableCell>
                        <Typography variant="body2">{log.userEmail || '—'}</Typography>
                        {log.userRole && <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>{log.userRole}</Typography>}
                      </TableCell>
                      <TableCell>
                        <Chip label={log.level} size="small" color={levelColor[log.level] || 'default'} sx={{ height: 20, fontSize: '10px', textTransform: 'capitalize' }} />
                      </TableCell>
                      <TableCell>{log.statusCode ? <Chip label={log.statusCode} size="small" sx={{ height: 20, fontSize: '10px', bgcolor: log.statusCode >= 500 ? '#FFEBEE' : log.statusCode >= 400 ? '#FFF8E1' : '#E8F5E9', color: log.statusCode >= 500 ? '#C62828' : log.statusCode >= 400 ? '#F57F17' : '#2E7D32' }} /> : '—'}</TableCell>
                      <TableCell><Typography variant="caption" color="text.secondary">{log.ipAddress || '—'}</Typography></TableCell>
                      <TableCell><Typography variant="caption" color="text.secondary">{dayjs(log.createdAt).fromNow()}</Typography></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {total > LIMIT && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                  <Pagination count={Math.ceil(total / LIMIT)} page={page} onChange={(_, p) => { setPage(p); loadLogs(p, levelFilter); }} color="primary" />
                </Box>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
