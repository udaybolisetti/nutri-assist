import { useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText,
  Box, Typography, Divider, Avatar, Chip, Tooltip, useTheme, useMediaQuery, alpha,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/SpaceDashboard';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import MonitorWeightIcon from '@mui/icons-material/MonitorWeight';
import AssessmentIcon from '@mui/icons-material/Assessment';
import LocalDiningIcon from '@mui/icons-material/LocalDining';
import PeopleIcon from '@mui/icons-material/People';
import BarChartIcon from '@mui/icons-material/BarChart';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import PersonIcon from '@mui/icons-material/Person';
import EventIcon from '@mui/icons-material/Event';
import ListAltIcon from '@mui/icons-material/ListAlt';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import { selectCurrentUser } from '../store/slices/authSlice.js';

const userMenu = [
  { label: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
  { label: 'Meal Plans', icon: <RestaurantMenuIcon />, path: '/meal-plans' },
  { label: 'Nutrition', icon: <LocalDiningIcon />, path: '/nutrition' },
  { label: 'Progress', icon: <MonitorWeightIcon />, path: '/progress' },
  { label: 'Reports', icon: <AssessmentIcon />, path: '/reports' },
];

const dietitianMenu = [
  { label: 'Dashboard', icon: <DashboardIcon />, path: '/dietitian/dashboard' },
  { label: 'Clients', icon: <PeopleIcon />, path: '/dietitian/clients' },
  { label: 'Meal Plans', icon: <RestaurantMenuIcon />, path: '/dietitian/meal-plans' },
];

const adminMenu = [
  { label: 'Dashboard', icon: <DashboardIcon />, path: '/admin/dashboard' },
  { label: 'Users', icon: <PeopleIcon />, path: '/admin/users' },
  { label: 'Dietitians', icon: <VerifiedUserIcon />, path: '/admin/dietitians' },
  { label: 'System Logs', icon: <ListAltIcon />, path: '/admin/logs' },
];

const sharedMenu = [
  { label: 'Profile', icon: <PersonIcon />, path: '/profile' },
];

const roleMenuMap = { user: userMenu, dietitian: dietitianMenu, admin: adminMenu };
const roleBadgeColor = { user: 'success', dietitian: 'info', admin: 'error' };

export default function Sidebar({ open, onClose, drawerWidth }) {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const user = useSelector(selectCurrentUser);

  const menuItems = roleMenuMap[user?.role] || [];

  const handleNav = (path) => {
    navigate(path);
    if (isMobile) onClose();
  };

  const isActive = (path) => location.pathname === path;

  const DrawerContent = () => (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Brand */}
      <Box sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box sx={{
          width: 40, height: 40, borderRadius: 2.5,
          background: 'linear-gradient(135deg, #2E7D32, #66BB6A)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0,
        }}>🥗</Box>
        <Box>
          <Typography variant="h6" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, lineHeight: 1.2 }}>
            Nutri-Assist
          </Typography>
          <Typography variant="caption" color="text.secondary">Nutrition Platform</Typography>
        </Box>
      </Box>

      <Divider sx={{ opacity: 0.5 }} />

      {/* User info pill */}
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Avatar
          src={user?.profileImage}
          sx={{ width: 40, height: 40, bgcolor: 'primary.main', fontWeight: 700, fontSize: 16, border: '2px solid', borderColor: 'primary.light' }}
        >
          {user?.name?.charAt(0).toUpperCase()}
        </Avatar>
        <Box sx={{ flex: 1, overflow: 'hidden' }}>
          <Typography variant="body2" fontWeight={700} noWrap>{user?.name}</Typography>
          <Chip label={user?.role} size="small" color={roleBadgeColor[user?.role]} sx={{ height: 18, fontSize: '10px', textTransform: 'capitalize' }} />
        </Box>
      </Box>

      <Divider sx={{ opacity: 0.5 }} />

      {/* Navigation */}
      <Box sx={{ flex: 1, overflowY: 'auto', py: 1 }}>
        <List dense>
          {menuItems.map((item) => {
            const active = isActive(item.path);
            return (
              <ListItem key={item.path} disablePadding sx={{ px: 1, mb: 0.5 }}>
                <ListItemButton
                  id={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
                  onClick={() => handleNav(item.path)}
                  selected={active}
                  sx={{
                    borderRadius: 2.5,
                    py: 1,
                    transition: 'all 0.2s',
                    '&.Mui-selected': {
                      bgcolor: alpha(theme.palette.primary.main, 0.12),
                      '& .MuiListItemIcon-root': { color: 'primary.main' },
                      '& .MuiListItemText-primary': { color: 'primary.main', fontWeight: 700 },
                    },
                    '&:hover': {
                      bgcolor: alpha(theme.palette.primary.main, 0.08),
                      transform: 'translateX(3px)',
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 38, color: active ? 'primary.main' : 'text.secondary', transition: 'color 0.2s' }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: active ? 700 : 500 }}
                  />
                  {active && (
                    <Box sx={{ width: 4, height: 28, borderRadius: 2, bgcolor: 'primary.main', ml: 1 }} />
                  )}
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>

        <Divider sx={{ my: 1, opacity: 0.5 }} />

        {/* Shared items */}
        <List dense>
          {sharedMenu.map((item) => {
            const active = isActive(item.path);
            return (
              <ListItem key={item.path} disablePadding sx={{ px: 1, mb: 0.5 }}>
                <ListItemButton
                  id={`nav-${item.label.toLowerCase()}`}
                  onClick={() => handleNav(item.path)}
                  selected={active}
                  sx={{
                    borderRadius: 2.5,
                    py: 1,
                    '&.Mui-selected': { bgcolor: alpha(theme.palette.primary.main, 0.1) },
                    '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.06), transform: 'translateX(3px)' },
                    transition: 'all 0.2s',
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 38, color: active ? 'primary.main' : 'text.secondary' }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText primary={item.label} primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: 500 }} />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      {/* Footer */}
      <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider' }}>
        <Typography variant="caption" color="text.disabled" display="block" align="center">
          Nutri-Assist v1.0.0
        </Typography>
      </Box>
    </Box>
  );

  return (
    <>
      {/* Mobile Drawer */}
      {isMobile && (
        <Drawer
          variant="temporary"
          open={open}
          onClose={onClose}
          ModalProps={{ keepMounted: true }}
          sx={{ '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box' } }}
        >
          <DrawerContent />
        </Drawer>
      )}

      {/* Desktop Drawer */}
      {!isMobile && (
        <Drawer
          variant="permanent"
          open={open}
          sx={{
            width: open ? drawerWidth : 0,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
              transform: open ? 'none' : `translateX(-${drawerWidth}px)`,
              transition: 'transform 0.3s ease, width 0.3s ease',
              overflowX: 'hidden',
            },
          }}
        >
          <DrawerContent />
        </Drawer>
      )}
    </>
  );
}
