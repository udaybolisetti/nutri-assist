import { Box, Container, Grid, Typography, useTheme, useMediaQuery } from '@mui/material';
import { Link } from 'react-router-dom';

/**
 * AuthLayout — glassmorphism card layout for Login/Register/ForgotPassword pages
 */
export default function AuthLayout({ title, subtitle, children }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  return (
    <Box sx={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      background: 'linear-gradient(135deg, #0D1F0D 0%, #1A2A1A 40%, #2E7D32 100%)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Decorative blobs */}
      {[{ top: '-10%', right: '-5%', size: 400, opacity: 0.08 }, { bottom: '-15%', left: '-10%', size: 500, opacity: 0.06 }].map((blob, i) => (
        <Box key={i} sx={{
          position: 'absolute',
          width: blob.size, height: blob.size,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #66BB6A, #2E7D32)',
          opacity: blob.opacity,
          top: blob.top, bottom: blob.bottom,
          left: blob.left, right: blob.right,
          filter: 'blur(60px)',
          pointerEvents: 'none',
        }} />
      ))}

      <Container maxWidth="sm" sx={{ position: 'relative', zIndex: 1, py: 4 }}>
        {/* Logo */}
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Box
            component={Link} to="/"
            sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.5, textDecoration: 'none' }}
          >
            <Box sx={{ width: 44, height: 44, borderRadius: 2.5, background: 'linear-gradient(135deg, #2E7D32, #66BB6A)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>🥗</Box>
            <Typography variant="h5" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, color: '#fff' }}>Nutri-Assist</Typography>
          </Box>
        </Box>

        {/* Card */}
        <Box sx={{
          background: 'rgba(255,255,255,0.05)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 4,
          p: { xs: 3, sm: 4 },
        }}>
          <Typography variant="h4" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, color: '#fff', mb: 0.5 }}>
            {title}
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', mb: 3 }}>{subtitle}</Typography>

          {/* Inject form fields with white text adaptation */}
          <Box sx={{
            '& .MuiTextField-root': { mb: 0 },
            '& .MuiOutlinedInput-root': {
              bgcolor: 'rgba(255,255,255,0.07)',
              '& fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
              '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.4)' },
              '&.Mui-focused fieldset': { borderColor: '#66BB6A' },
            },
            '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.6)' },
            '& .MuiInputLabel-root.Mui-focused': { color: '#66BB6A' },
            '& .MuiOutlinedInput-input': { color: '#fff' },
            '& .MuiInputAdornment-root .MuiSvgIcon-root': { color: 'rgba(255,255,255,0.4)' },
            '& .MuiFormHelperText-root': { color: '#ff8a80' },
            '& .MuiSelect-select': { color: '#fff' },
          }}>
            {children}
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
