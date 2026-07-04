import { useNavigate } from 'react-router-dom';
import { Box, Typography, Button, Container } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../store/slices/authSlice.js';

export default function NotFound() {
  const navigate = useNavigate();
  const user = useSelector(selectCurrentUser);

  const getDashboard = () => {
    const map = { user: '/dashboard', dietitian: '/dietitian/dashboard', admin: '/admin/dashboard' };
    return user ? (map[user.role] || '/') : '/';
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #0D1F0D 0%, #1A2A1A 100%)',
    }}>
      <Container maxWidth="sm" sx={{ textAlign: 'center' }}>
        {/* Animated 404 */}
        <Box sx={{ fontSize: '8rem', fontFamily: "'Outfit', sans-serif", fontWeight: 900, background: 'linear-gradient(135deg, #2E7D32, #66BB6A)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1, mb: 2, animation: 'pulse 2s infinite' }}>
          404
        </Box>
        <Typography sx={{ fontSize: 48, mb: 2 }}>🥗</Typography>
        <Typography variant="h4" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, color: '#fff', mb: 1 }}>
          Page Not Found
        </Typography>
        <Typography sx={{ color: 'rgba(255,255,255,0.6)', mb: 4, lineHeight: 1.7 }}>
          Looks like this page went on a diet and disappeared! The page you're looking for doesn't exist or has been moved.
        </Typography>
        <Button
          id="go-home-btn"
          variant="contained"
          startIcon={<HomeIcon />}
          onClick={() => navigate(getDashboard())}
          sx={{ borderRadius: 3, px: 4, py: 1.5, fontSize: '1rem', fontWeight: 700 }}
        >
          {user ? 'Go to Dashboard' : 'Go Home'}
        </Button>
      </Container>
      <style>{`@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.7; } }`}</style>
    </Box>
  );
}
