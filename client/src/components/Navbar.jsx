import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  AppBar, Toolbar, IconButton, Typography, Box, Badge, Avatar, Menu, MenuItem,
  Divider, Tooltip, Button, useTheme, alpha,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import NotificationsIcon from '@mui/icons-material/NotificationsOutlined';
import DarkModeIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeIcon from '@mui/icons-material/LightModeOutlined';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LogoutIcon from '@mui/icons-material/Logout';
import SettingsIcon from '@mui/icons-material/Settings';
import { logout, selectCurrentUser } from '../store/slices/authSlice.js';
import { useThemeContext } from '../contexts/ThemeContext.jsx';
import { authService, notificationService } from '../services/index.js';
import { setNotifications, markAllRead } from '../store/slices/notificationSlice.js';
import NotificationPanel from './NotificationPanel.jsx';
import { useToast } from '../hooks/useToast.jsx';

export default function Navbar({ onMenuClick }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const theme = useTheme();
  const { isDark, toggleTheme } = useThemeContext();
  const user = useSelector(selectCurrentUser);
  const unreadCount = useSelector(s => s.notifications.unreadCount);
  const toast = useToast();

  const [anchorEl, setAnchorEl] = useState(null);
  const [notifAnchor, setNotifAnchor] = useState(null);

  useEffect(() => {
    // Load notifications
    notificationService.getAll({ limit: 10 }).then(res => {
      dispatch(setNotifications({ notifications: res.data.data, unreadCount: res.data.unreadCount }));
    }).catch(() => {});
  }, []);

  const handleLogout = async () => {
    try {
      await authService.logout();
    } finally {
      dispatch(logout());
      toast.success('Logged out successfully');
      navigate('/login');
    }
  };

  const roleDashboard = {
    user: '/dashboard',
    dietitian: '/dietitian/dashboard',
    admin: '/admin/dashboard',
  };

  return (
    <AppBar position="fixed" elevation={0} sx={{ zIndex: theme.zIndex.drawer + 1 }}>
      <Toolbar sx={{ px: { xs: 1, sm: 2 } }}>
        {/* Hamburger */}
        <IconButton id="menu-toggle-btn" onClick={onMenuClick} edge="start" sx={{ mr: 1, color: 'text.primary' }}>
          <MenuIcon />
        </IconButton>

        {/* Logo */}
        <Box
          onClick={() => navigate(roleDashboard[user?.role] || '/')}
          sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer', mr: 'auto' }}
        >
          <Box sx={{
            width: 34, height: 34, borderRadius: 2,
            background: 'linear-gradient(135deg, #2E7D32, #66BB6A)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '18px',
          }}>
            🥗
          </Box>
          <Typography variant="h6" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, color: 'primary.main', display: { xs: 'none', sm: 'block' } }}>
            Nutri-Assist
          </Typography>
        </Box>

        {/* Dark mode toggle */}
        <Tooltip title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
          <IconButton onClick={toggleTheme} sx={{ color: 'text.primary' }}>
            {isDark ? <LightModeIcon /> : <DarkModeIcon />}
          </IconButton>
        </Tooltip>

        {/* Notifications bell */}
        <Tooltip title="Notifications">
          <IconButton id="notifications-btn" onClick={e => setNotifAnchor(e.currentTarget)} sx={{ color: 'text.primary' }}>
            <Badge badgeContent={unreadCount} color="error" max={9}>
              <NotificationsIcon />
            </Badge>
          </IconButton>
        </Tooltip>

        {/* User avatar */}
        <Tooltip title="Account">
          <IconButton id="user-menu-btn" onClick={e => setAnchorEl(e.currentTarget)} sx={{ ml: 0.5 }}>
            <Avatar
              src={user?.profileImage ? (user.profileImage.startsWith('http') ? user.profileImage : `/uploads/${user.profileImage.replace('/uploads/','')}`) : ''}
              sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: '14px', fontWeight: 700 }}
            >
              {user?.name?.charAt(0).toUpperCase()}
            </Avatar>
          </IconButton>
        </Tooltip>

        {/* User menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={() => setAnchorEl(null)}
          PaperProps={{ sx: { borderRadius: 3, minWidth: 220, mt: 1 } }}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          <Box sx={{ px: 2, py: 1.5 }}>
            <Typography variant="subtitle1" fontWeight={700}>{user?.name}</Typography>
            <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
              {user?.email}
            </Typography>
          </Box>
          <Divider />
          <MenuItem id="profile-menu-item" onClick={() => { setAnchorEl(null); navigate('/profile'); }}>
            <AccountCircleIcon sx={{ mr: 1.5, fontSize: 20 }} /> Profile
          </MenuItem>
          <MenuItem id="settings-menu-item" onClick={() => { setAnchorEl(null); navigate('/settings'); }}>
            <SettingsIcon sx={{ mr: 1.5, fontSize: 20 }} /> Settings
          </MenuItem>
          <Divider />
          <MenuItem id="logout-menu-item" onClick={handleLogout} sx={{ color: 'error.main' }}>
            <LogoutIcon sx={{ mr: 1.5, fontSize: 20 }} /> Logout
          </MenuItem>
        </Menu>

        {/* Notification panel */}
        <NotificationPanel anchor={notifAnchor} onClose={() => setNotifAnchor(null)} />
      </Toolbar>
    </AppBar>
  );
}
