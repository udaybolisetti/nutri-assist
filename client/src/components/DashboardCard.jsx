import { Box, Card, CardContent, Typography, Avatar, Skeleton, Chip } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';

/**
 * DashboardCard — stat card with icon, value, label, and optional trend
 * Props: title, value, subtitle, icon, color, trend, trendValue, loading
 */
export default function DashboardCard({ title, value, subtitle, icon, color = '#2E7D32', trend, trendValue, loading = false }) {
  if (loading) {
    return (
      <Card sx={{ height: '100%' }}>
        <CardContent sx={{ p: 2.5 }}>
          <Skeleton variant="circular" width={48} height={48} sx={{ mb: 2 }} />
          <Skeleton variant="text" width="40%" height={40} />
          <Skeleton variant="text" width="70%" />
        </CardContent>
      </Card>
    );
  }

  const trendPositive = trend === 'up';

  return (
    <Card
      sx={{
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0, right: 0,
          width: 80, height: 80,
          borderRadius: '0 0 0 80px',
          background: `${color}18`,
        },
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        {/* Icon */}
        <Avatar
          sx={{
            width: 48, height: 48, mb: 2,
            background: `linear-gradient(135deg, ${color}30 0%, ${color}20 100%)`,
            color: color,
            fontSize: 22,
          }}
        >
          {icon}
        </Avatar>

        {/* Value */}
        <Typography
          variant="h4"
          sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, color: color, lineHeight: 1.1, mb: 0.5 }}
        >
          {value}
        </Typography>

        {/* Label */}
        <Typography variant="body2" color="text.secondary" fontWeight={500}>
          {title}
        </Typography>

        {/* Subtitle / trend */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
          {trend && trendValue && (
            <Chip
              icon={trendPositive ? <TrendingUpIcon sx={{ fontSize: '14px !important' }} /> : <TrendingDownIcon sx={{ fontSize: '14px !important' }} />}
              label={trendValue}
              size="small"
              sx={{
                bgcolor: trendPositive ? '#E8F5E9' : '#FFEBEE',
                color: trendPositive ? '#2E7D32' : '#C62828',
                fontWeight: 700,
                fontSize: '11px',
                height: 22,
                '& .MuiChip-icon': { color: 'inherit' },
              }}
            />
          )}
          {subtitle && (
            <Typography variant="caption" color="text.disabled">{subtitle}</Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
