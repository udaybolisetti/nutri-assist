import {
  Box, Typography, Card, CardContent, Grid, Switch, FormControlLabel,
  Divider, List, ListItem, ListItemText, ListItemSecondaryAction, Button, Chip,
} from '@mui/material';
import { useThemeContext } from '../../contexts/ThemeContext.jsx';
import DarkModeIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeIcon from '@mui/icons-material/LightModeOutlined';
import NotificationsIcon from '@mui/icons-material/Notifications';
import SecurityIcon from '@mui/icons-material/Security';
import InfoIcon from '@mui/icons-material/Info';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../store/slices/authSlice.js';

export default function Settings() {
  const { isDark, toggleTheme } = useThemeContext();
  const user = useSelector(selectCurrentUser);

  return (
    <Box className="fade-in">
      <Typography variant="h4" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, mb: 3 }}>Settings</Typography>

      <Grid container spacing={3}>
        {/* Appearance */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                {isDark ? <DarkModeIcon color="primary" /> : <LightModeIcon color="primary" />}
                <Typography variant="h6" fontWeight={700}>Appearance</Typography>
              </Box>
              <Divider sx={{ mb: 2 }} />
              <FormControlLabel
                control={<Switch checked={isDark} onChange={toggleTheme} color="primary" />}
                label={
                  <Box>
                    <Typography variant="body1" fontWeight={600}>Dark Mode</Typography>
                    <Typography variant="body2" color="text.secondary">Use a dark theme to reduce eye strain</Typography>
                  </Box>
                }
                sx={{ alignItems: 'flex-start', gap: 1 }}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Notifications */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <NotificationsIcon color="primary" />
                <Typography variant="h6" fontWeight={700}>Notifications</Typography>
              </Box>
              <Divider sx={{ mb: 2 }} />
              <List disablePadding>
                {[
                  { label: 'Meal Plan Alerts', desc: 'When a new meal plan is assigned' },
                  { label: 'Progress Reminders', desc: 'Daily reminder to log your progress' },
                  { label: 'Weekly Reports', desc: 'Receive weekly summary email' },
                ].map(item => (
                  <ListItem key={item.label} disablePadding sx={{ py: 1 }}>
                    <ListItemText primary={<Typography variant="body1" fontWeight={600}>{item.label}</Typography>} secondary={item.desc} />
                    <ListItemSecondaryAction>
                      <Switch defaultChecked color="primary" size="small" />
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Account Info */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <SecurityIcon color="primary" />
                <Typography variant="h6" fontWeight={700}>Account</Typography>
              </Box>
              <Divider sx={{ mb: 2 }} />
              <List disablePadding>
                {[
                  { label: 'Account Type', value: user?.role },
                  { label: 'Email Verified', value: user?.isVerified ? 'Yes' : 'No' },
                  { label: 'Member Since', value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long' }) : '—' },
                ].map(item => (
                  <ListItem key={item.label} disablePadding sx={{ py: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                    <ListItemText primary={item.label} secondary={item.value} primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }} secondaryTypographyProps={{ variant: 'body1', fontWeight: 700 }} />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* About */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <InfoIcon color="primary" />
                <Typography variant="h6" fontWeight={700}>About</Typography>
              </Box>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <Box sx={{ width: 40, height: 40, borderRadius: 2, background: 'linear-gradient(135deg, #2E7D32, #66BB6A)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>🥗</Box>
                <Box>
                  <Typography fontWeight={700}>Nutri-Assist</Typography>
                  <Typography variant="caption" color="text.secondary">Version 1.0.0</Typography>
                </Box>
              </Box>
              <Typography variant="body2" color="text.secondary" lineHeight={1.6}>
                Nutri-Assist is a comprehensive nutrition and health management platform connecting users with certified dietitians. Built with React, Node.js, and MongoDB.
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mt: 2, flexWrap: 'wrap' }}>
                <Chip label="React 18" size="small" sx={{ bgcolor: '#E8F5E9', color: '#2E7D32' }} />
                <Chip label="Node.js" size="small" sx={{ bgcolor: '#E8F5E9', color: '#2E7D32' }} />
                <Chip label="MongoDB" size="small" sx={{ bgcolor: '#E8F5E9', color: '#2E7D32' }} />
                <Chip label="Material UI" size="small" sx={{ bgcolor: '#E8F5E9', color: '#2E7D32' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
