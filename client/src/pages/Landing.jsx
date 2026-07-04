import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Box, Container, Typography, Button, Grid, Card, CardContent, Avatar,
  AppBar, Toolbar, Chip, Stack, Divider, useTheme, useMediaQuery,
} from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import TrackChangesIcon from '@mui/icons-material/TrackChanges';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart';
import GroupIcon from '@mui/icons-material/Group';
import StarIcon from '@mui/icons-material/Star';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { selectIsAuthenticated, selectCurrentUser } from '../store/slices/authSlice.js';
import { useThemeContext } from '../contexts/ThemeContext.jsx';
import DarkModeIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeIcon from '@mui/icons-material/LightModeOutlined';

const features = [
  { icon: '🥗', title: 'Personalized Meal Plans', desc: 'Get custom meal plans crafted by certified dietitians tailored to your health goals and dietary preferences.', color: '#2E7D32' },
  { icon: '📊', title: 'Smart Analytics', desc: 'Track calories, macros, water intake, and weight with beautiful charts and weekly insights.', color: '#43A047' },
  { icon: '🏃', title: 'Progress Tracking', desc: 'Monitor your fitness journey with daily logs, BMI calculations, and milestone tracking.', color: '#66BB6A' },
  { icon: '👨‍⚕️', title: 'Expert Dietitians', desc: 'Connect directly with verified nutrition experts for consultations and personalized guidance.', color: '#388E3C' },
  { icon: '🔔', title: 'Smart Reminders', desc: 'Never miss a meal or water target with intelligent in-app notifications and reminders.', color: '#558B2F' },
  { icon: '📄', title: 'PDF Reports', desc: 'Download comprehensive weekly and monthly nutrition reports to share with your healthcare provider.', color: '#33691E' },
];

const testimonials = [
  { name: 'Priya R.', role: 'Lost 12kg in 3 months', avatar: 'P', rating: 5, text: 'Nutri-Assist completely transformed my relationship with food. My dietitian Dr. Priya created a plan that actually works for me!' },
  { name: 'Vikram S.', role: 'Gained 5kg muscle', avatar: 'V', rating: 5, text: 'The progress tracking and macro monitoring are incredible. I can see exactly how my nutrition aligns with my fitness goals.' },
  { name: 'Anjali M.', role: 'Managing diabetes', avatar: 'A', rating: 5, text: 'As someone with diabetes, having a specialized meal plan has been life-changing. My blood sugar is now consistently in the normal range.' },
];

const plans = [
  { name: 'Free', price: '₹0', period: '/month', color: '#66BB6A', features: ['Basic calorie tracking', 'Food database access', 'Weekly reports', 'Mobile responsive'] },
  { name: 'Pro', price: '₹499', period: '/month', color: '#2E7D32', popular: true, features: ['Everything in Free', '1 Dietitian consultation', 'Custom meal plans', 'PDF exports', 'Progress analytics'] },
  { name: 'Premium', price: '₹999', period: '/month', color: '#1B5E20', features: ['Everything in Pro', 'Unlimited consultations', 'Priority support', 'Family plan (4 users)', 'Advanced analytics'] },
];

export default function Landing() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isAuth = useSelector(selectIsAuthenticated);
  const user = useSelector(selectCurrentUser);
  const { isDark, toggleTheme } = useThemeContext();

  const getDashboard = () => {
    const map = { user: '/dashboard', dietitian: '/dietitian/dashboard', admin: '/admin/dashboard' };
    return map[user?.role] || '/dashboard';
  };

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      {/* ── Navbar ── */}
      <AppBar position="fixed" elevation={0}>
        <Toolbar>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: 'auto' }}>
            <Box sx={{ width: 36, height: 36, borderRadius: 2, background: 'linear-gradient(135deg, #2E7D32, #66BB6A)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🥗</Box>
            <Typography variant="h6" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, color: 'primary.main' }}>Nutri-Assist</Typography>
          </Box>
          <Button onClick={toggleTheme} sx={{ minWidth: 'auto', mr: 1 }}>{isDark ? <LightModeIcon /> : <DarkModeIcon />}</Button>
          {isAuth ? (
            <Button id="go-dashboard-btn" variant="contained" onClick={() => navigate(getDashboard())} endIcon={<ArrowForwardIcon />}>Dashboard</Button>
          ) : (
            <Stack direction="row" gap={1}>
              <Button id="login-btn" variant="outlined" onClick={() => navigate('/login')}>Login</Button>
              <Button id="register-btn" variant="contained" onClick={() => navigate('/register')}>Get Started</Button>
            </Stack>
          )}
        </Toolbar>
      </AppBar>

      {/* ── Hero ── */}
      <Box sx={{
        pt: { xs: 12, md: 14 }, pb: { xs: 8, md: 12 },
        background: isDark
          ? 'radial-gradient(ellipse at top, rgba(46,125,50,0.2) 0%, transparent 70%)'
          : 'radial-gradient(ellipse at top, rgba(200,230,200,0.4) 0%, transparent 70%)',
        textAlign: 'center',
      }}>
        <Container maxWidth="md">
          <Chip label="🌟 Trusted by 10,000+ users" sx={{ mb: 3, bgcolor: '#E8F5E9', color: '#2E7D32', fontWeight: 700 }} />
          <Typography variant={isMobile ? 'h3' : 'h1'} sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, mb: 2, lineHeight: 1.1 }}>
            Your{' '}
            <Box component="span" sx={{ background: 'linear-gradient(135deg, #2E7D32, #66BB6A)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Smart Nutrition
            </Box>{' '}
            Assistant
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ mb: 4, maxWidth: 600, mx: 'auto', fontWeight: 400, lineHeight: 1.6 }}>
            Get personalized meal plans, track your nutrition, and connect with certified dietitians — all in one beautiful platform.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} gap={2} justifyContent="center">
            <Button id="hero-get-started-btn" variant="contained" size="large" onClick={() => navigate('/register')} endIcon={<ArrowForwardIcon />}
              sx={{ px: 4, py: 1.5, fontSize: '1rem', borderRadius: 3 }}>
              Start Free Today
            </Button>
            <Button id="hero-learn-more-btn" variant="outlined" size="large" onClick={() => navigate('/login')}
              sx={{ px: 4, py: 1.5, fontSize: '1rem', borderRadius: 3 }}>
              I have an account
            </Button>
          </Stack>

          {/* Stats */}
          <Grid container spacing={3} justifyContent="center" sx={{ mt: 6 }}>
            {[['10,000+', 'Active Users'], ['500+', 'Dietitians'], ['95%', 'Goal Achievement'], ['4.9★', 'User Rating']].map(([val, label]) => (
              <Grid item xs={6} sm={3} key={label}>
                <Typography variant="h4" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, color: 'primary.main' }}>{val}</Typography>
                <Typography variant="body2" color="text.secondary">{label}</Typography>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* ── Features ── */}
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 10 } }}>
        <Box textAlign="center" mb={6}>
          <Chip label="Features" sx={{ mb: 2, bgcolor: '#E8F5E9', color: '#2E7D32', fontWeight: 700 }} />
          <Typography variant="h3" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800 }}>Everything You Need</Typography>
          <Typography color="text.secondary" sx={{ mt: 1, maxWidth: 500, mx: 'auto' }}>
            A complete suite of nutrition tools designed to help you achieve your health goals faster.
          </Typography>
        </Box>
        <Grid container spacing={3}>
          {features.map((f, i) => (
            <Grid item xs={12} sm={6} md={4} key={i}>
              <Card sx={{ height: '100%', p: 1 }} className="fade-in-up">
                <CardContent>
                  <Box sx={{ fontSize: 40, mb: 2 }}>{f.icon}</Box>
                  <Typography variant="h6" fontWeight={700} gutterBottom>{f.title}</Typography>
                  <Typography variant="body2" color="text.secondary" lineHeight={1.7}>{f.desc}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* ── Testimonials ── */}
      <Box sx={{ bgcolor: isDark ? 'rgba(46,125,50,0.05)' : '#F1F8E9', py: { xs: 6, md: 10 } }}>
        <Container maxWidth="lg">
          <Box textAlign="center" mb={6}>
            <Chip label="Testimonials" sx={{ mb: 2, bgcolor: '#E8F5E9', color: '#2E7D32', fontWeight: 700 }} />
            <Typography variant="h3" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800 }}>Real Results, Real Stories</Typography>
          </Box>
          <Grid container spacing={3}>
            {testimonials.map((t, i) => (
              <Grid item xs={12} md={4} key={i}>
                <Card sx={{ height: '100%', p: 1 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', gap: 0.3, mb: 2 }}>
                      {[...Array(t.rating)].map((_, j) => <StarIcon key={j} sx={{ color: '#FFC107', fontSize: 18 }} />)}
                    </Box>
                    <Typography variant="body1" sx={{ mb: 3, lineHeight: 1.7, fontStyle: 'italic' }}>"{t.text}"</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar sx={{ bgcolor: 'primary.main', fontWeight: 700 }}>{t.avatar}</Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight={700}>{t.name}</Typography>
                        <Typography variant="caption" color="primary.main" fontWeight={600}>{t.role}</Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* ── Pricing ── */}
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 10 } }}>
        <Box textAlign="center" mb={6}>
          <Chip label="Pricing" sx={{ mb: 2, bgcolor: '#E8F5E9', color: '#2E7D32', fontWeight: 700 }} />
          <Typography variant="h3" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800 }}>Simple, Transparent Pricing</Typography>
        </Box>
        <Grid container spacing={3} alignItems="center">
          {plans.map((plan, i) => (
            <Grid item xs={12} md={4} key={i}>
              <Card sx={{
                height: '100%',
                border: plan.popular ? `2px solid ${plan.color}` : undefined,
                transform: plan.popular ? 'scale(1.03)' : 'none',
                position: 'relative',
              }}>
                {plan.popular && (
                  <Chip label="Most Popular" size="small" sx={{ position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)', bgcolor: '#2E7D32', color: '#fff', fontWeight: 700 }} />
                )}
                <CardContent sx={{ p: 3, textAlign: 'center' }}>
                  <Typography variant="h6" fontWeight={700} color="text.secondary">{plan.name}</Typography>
                  <Box sx={{ my: 2 }}>
                    <Typography variant="h3" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, color: plan.color }}>{plan.price}</Typography>
                    <Typography variant="caption" color="text.secondary">{plan.period}</Typography>
                  </Box>
                  <Divider sx={{ my: 2 }} />
                  <Stack spacing={1.5} sx={{ mb: 3, textAlign: 'left' }}>
                    {plan.features.map((f, j) => (
                      <Box key={j} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CheckCircleIcon sx={{ color: plan.color, fontSize: 18 }} />
                        <Typography variant="body2">{f}</Typography>
                      </Box>
                    ))}
                  </Stack>
                  <Button
                    id={`plan-${plan.name.toLowerCase()}-btn`}
                    variant={plan.popular ? 'contained' : 'outlined'}
                    fullWidth
                    onClick={() => navigate('/register')}
                    sx={{ borderRadius: 2.5, borderColor: plan.color, color: plan.popular ? '#fff' : plan.color }}
                  >
                    Get Started
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* ── CTA ── */}
      <Box sx={{ background: 'linear-gradient(135deg, #2E7D32 0%, #43A047 100%)', py: { xs: 6, md: 8 }, textAlign: 'center' }}>
        <Container maxWidth="md">
          <Typography variant="h3" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, color: '#fff', mb: 2 }}>
            Ready to Transform Your Health?
          </Typography>
          <Typography color="rgba(255,255,255,0.8)" sx={{ mb: 4, fontSize: '1.1rem' }}>
            Join thousands of people achieving their nutrition goals with Nutri-Assist.
          </Typography>
          <Button
            id="cta-signup-btn"
            variant="contained"
            size="large"
            onClick={() => navigate('/register')}
            sx={{ bgcolor: '#fff', color: '#2E7D32', fontWeight: 700, px: 5, py: 1.5, borderRadius: 3, fontSize: '1rem', '&:hover': { bgcolor: '#f0f0f0', transform: 'translateY(-2px)' } }}
          >
            Start Free — No Credit Card Required
          </Button>
        </Container>
      </Box>

      {/* ── Footer ── */}
      <Box sx={{ bgcolor: isDark ? '#0A1A0A' : '#1A2A1A', color: 'rgba(255,255,255,0.7)', py: 4, textAlign: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'center', mb: 1 }}>
          <Box sx={{ fontSize: 20 }}>🥗</Box>
          <Typography variant="body2" fontWeight={700} color="rgba(255,255,255,0.9)">Nutri-Assist</Typography>
        </Box>
        <Typography variant="caption">© {new Date().getFullYear()} Nutri-Assist. Built with ❤️ for healthier lives.</Typography>
      </Box>
    </Box>
  );
}
