import { createTheme, alpha } from '@mui/material/styles';

// ─── Color Palette ────────────────────────────────────────────────────────────
const green = {
  50: '#F1F8E9',
  100: '#DCEDC8',
  200: '#C5E1A5',
  300: '#AED581',
  400: '#9CCC65',
  500: '#8BC34A',
  600: '#7CB342',
  700: '#558B2F',
  800: '#2E7D32',
  900: '#1B5E20',
};

// ─── Light Theme ─────────────────────────────────────────────────────────────
export const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#2E7D32', light: '#66BB6A', dark: '#1B5E20', contrastText: '#fff' },
    secondary: { main: '#43A047', light: '#76d275', dark: '#00701a', contrastText: '#fff' },
    success: { main: '#4CAF50' },
    warning: { main: '#FF9800' },
    error: { main: '#f44336' },
    info: { main: '#29B6F6' },
    background: { default: '#F8FFF8', paper: '#FFFFFF' },
    text: { primary: '#1A2A1A', secondary: '#4A6A4A' },
    divider: alpha('#2E7D32', 0.12),
  },
  typography: {
    fontFamily: "'Inter', 'Outfit', sans-serif",
    h1: { fontFamily: "'Outfit', sans-serif", fontWeight: 800 },
    h2: { fontFamily: "'Outfit', sans-serif", fontWeight: 700 },
    h3: { fontFamily: "'Outfit', sans-serif", fontWeight: 700 },
    h4: { fontFamily: "'Outfit', sans-serif", fontWeight: 600 },
    h5: { fontFamily: "'Outfit', sans-serif", fontWeight: 600 },
    h6: { fontFamily: "'Outfit', sans-serif", fontWeight: 600 },
    body1: { fontFamily: "'Inter', sans-serif" },
    body2: { fontFamily: "'Inter', sans-serif" },
    button: { fontFamily: "'Inter', sans-serif", fontWeight: 600, textTransform: 'none' },
  },
  shape: { borderRadius: 12 },
  shadows: [
    'none',
    '0 2px 8px rgba(46,125,50,0.08)',
    '0 4px 16px rgba(46,125,50,0.12)',
    '0 8px 24px rgba(46,125,50,0.16)',
    '0 12px 32px rgba(46,125,50,0.20)',
    ...Array(20).fill('0 16px 40px rgba(46,125,50,0.24)'),
  ],
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: '10px 24px',
          fontWeight: 600,
          transition: 'all 0.2s ease',
          '&:hover': { transform: 'translateY(-1px)', boxShadow: '0 6px 20px rgba(46,125,50,0.3)' },
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #2E7D32 0%, #43A047 100%)',
          '&:hover': { background: 'linear-gradient(135deg, #1B5E20 0%, #2E7D32 100%)' },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 4px 20px rgba(46,125,50,0.08)',
          border: '1px solid rgba(46,125,50,0.08)',
          transition: 'all 0.3s ease',
          '&:hover': { boxShadow: '0 8px 30px rgba(46,125,50,0.15)', transform: 'translateY(-2px)' },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 10,
            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#43A047' },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: { root: { borderRadius: 8, fontWeight: 600 } },
    },
    MuiPaper: {
      styleOverrides: {
        root: { borderRadius: 16 },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'rgba(255,255,255,0.85)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(46,125,50,0.1)',
          boxShadow: '0 2px 20px rgba(46,125,50,0.08)',
          color: '#1A2A1A',
        },
      },
    },
  },
});

// ─── Dark Theme ───────────────────────────────────────────────────────────────
export const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#66BB6A', light: '#98EE99', dark: '#338A3E', contrastText: '#000' },
    secondary: { main: '#43A047', light: '#76d275', dark: '#00701a', contrastText: '#000' },
    success: { main: '#66BB6A' },
    warning: { main: '#FFA726' },
    error: { main: '#EF5350' },
    info: { main: '#29B6F6' },
    background: { default: '#0A1A0A', paper: '#111E11' },
    text: { primary: '#E8F5E9', secondary: '#A5D6A7' },
    divider: alpha('#66BB6A', 0.15),
  },
  typography: {
    fontFamily: "'Inter', 'Outfit', sans-serif",
    h1: { fontFamily: "'Outfit', sans-serif", fontWeight: 800 },
    h2: { fontFamily: "'Outfit', sans-serif", fontWeight: 700 },
    h3: { fontFamily: "'Outfit', sans-serif", fontWeight: 700 },
    h4: { fontFamily: "'Outfit', sans-serif", fontWeight: 600 },
    h5: { fontFamily: "'Outfit', sans-serif", fontWeight: 600 },
    h6: { fontFamily: "'Outfit', sans-serif", fontWeight: 600 },
    button: { fontFamily: "'Inter', sans-serif", fontWeight: 600, textTransform: 'none' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: '10px 24px',
          fontWeight: 600,
          transition: 'all 0.2s ease',
          '&:hover': { transform: 'translateY(-1px)' },
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #338A3E 0%, #66BB6A 100%)',
          color: '#fff',
          '&:hover': { background: 'linear-gradient(135deg, #1B5E20 0%, #43A047 100%)' },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          background: 'linear-gradient(135deg, #111E11 0%, #162016 100%)',
          border: '1px solid rgba(102,187,106,0.15)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
          transition: 'all 0.3s ease',
          '&:hover': { border: '1px solid rgba(102,187,106,0.35)', transform: 'translateY(-2px)' },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 10,
            background: 'rgba(102,187,106,0.05)',
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'rgba(17,30,17,0.9)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(102,187,106,0.15)',
          boxShadow: '0 2px 20px rgba(0,0,0,0.3)',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          background: 'linear-gradient(180deg, #0D1A0D 0%, #111E11 100%)',
          borderRight: '1px solid rgba(102,187,106,0.15)',
        },
      },
    },
  },
});
