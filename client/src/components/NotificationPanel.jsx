import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Popover, Box, Typography, List, ListItem, ListItemText, ListItemIcon,
  IconButton, Button, Chip, Divider, Tooltip,
} from '@mui/material';
import CircleIcon from '@mui/icons-material/Circle';
import DeleteIcon from '@mui/icons-material/Delete';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import { markAllRead, removeNotification } from '../store/slices/notificationSlice.js';
import { notificationService } from '../services/index.js';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
dayjs.extend(relativeTime);

const typeColors = { info: '#29B6F6', success: '#4CAF50', warning: '#FF9800', error: '#f44336', meal_plan: '#66BB6A', appointment: '#AB47BC', report: '#42A5F5' };

export default function NotificationPanel({ anchor, onClose }) {
  const dispatch = useDispatch();
  const notifications = useSelector(s => s.notifications.items);
  const open = Boolean(anchor);

  const handleMarkAllRead = async () => {
    await notificationService.markRead([]);
    dispatch(markAllRead());
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    await notificationService.delete(id);
    dispatch(removeNotification(id));
  };

  return (
    <Popover
      open={open}
      anchorEl={anchor}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      PaperProps={{ sx: { width: 360, borderRadius: 3, boxShadow: '0 8px 40px rgba(0,0,0,0.15)', mt: 1 } }}
    >
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h6" fontWeight={700}>Notifications</Typography>
        <Tooltip title="Mark all read">
          <IconButton size="small" onClick={handleMarkAllRead}><DoneAllIcon fontSize="small" /></IconButton>
        </Tooltip>
      </Box>
      <Divider />
      <List sx={{ maxHeight: 380, overflowY: 'auto', py: 0 }}>
        {notifications.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
            <Typography>No notifications</Typography>
          </Box>
        ) : notifications.map((n) => (
          <ListItem
            key={n._id}
            alignItems="flex-start"
            sx={{
              bgcolor: n.read ? 'transparent' : 'action.hover',
              transition: 'background 0.2s',
              '&:hover': { bgcolor: 'action.selected' },
              borderBottom: '1px solid',
              borderColor: 'divider',
              pr: 1,
            }}
            secondaryAction={
              <IconButton size="small" onClick={(e) => handleDelete(e, n._id)}>
                <DeleteIcon fontSize="small" sx={{ color: 'text.disabled' }} />
              </IconButton>
            }
          >
            <ListItemIcon sx={{ mt: 1, minWidth: 28 }}>
              <CircleIcon sx={{ fontSize: 10, color: typeColors[n.type] || '#29B6F6' }} />
            </ListItemIcon>
            <ListItemText
              primary={<Typography variant="body2" fontWeight={n.read ? 400 : 600}>{n.title}</Typography>}
              secondary={
                <>
                  <Typography variant="caption" display="block">{n.message}</Typography>
                  <Typography variant="caption" color="text.disabled">{dayjs(n.createdAt).fromNow()}</Typography>
                </>
              }
            />
          </ListItem>
        ))}
      </List>
    </Popover>
  );
}
