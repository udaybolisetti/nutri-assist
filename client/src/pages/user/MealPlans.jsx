import { useState, useEffect } from 'react';
import {
  Box, Grid, Typography, Card, CardContent, CardHeader, Chip, Button,
  Collapse, Divider, List, ListItem, ListItemText, Skeleton, Alert,
  IconButton, Tooltip,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { mealPlanService } from '../../services/index.js';
import dayjs from 'dayjs';

const MealSection = ({ title, emoji, items = [] }) => {
  const [open, setOpen] = useState(true);
  if (!items.length) return null;
  const totalCals = items.reduce((s, i) => s + (i.calories || 0), 0);
  return (
    <Box sx={{ mb: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
      <Box
        sx={{ p: 1.5, display: 'flex', alignItems: 'center', cursor: 'pointer', bgcolor: 'action.hover', '&:hover': { bgcolor: 'action.selected' } }}
        onClick={() => setOpen(o => !o)}
      >
        <Typography variant="body1" fontWeight={700} sx={{ mr: 'auto' }}>{emoji} {title}</Typography>
        <Chip label={`${totalCals} kcal`} size="small" sx={{ mr: 1, bgcolor: '#E8F5E9', color: '#2E7D32', fontWeight: 700 }} />
        {open ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
      </Box>
      <Collapse in={open}>
        <List dense>
          {items.map((item, i) => (
            <ListItem key={i} sx={{ borderTop: '1px solid', borderColor: 'divider' }}
              secondaryAction={
                <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                  <Chip label={`P: ${item.protein || 0}g`} size="small" sx={{ height: 18, fontSize: '10px', bgcolor: '#E8F5E9', color: '#2E7D32' }} />
                  <Chip label={`C: ${item.carbs || 0}g`} size="small" sx={{ height: 18, fontSize: '10px', bgcolor: '#E3F2FD', color: '#1565C0' }} />
                  <Chip label={`F: ${item.fat || 0}g`} size="small" sx={{ height: 18, fontSize: '10px', bgcolor: '#FFF8E1', color: '#F57F17' }} />
                </Box>
              }
            >
              <ListItemText
                primary={item.foodName}
                secondary={`${item.quantity}${item.unit || 'g'} • ${item.calories || 0} kcal`}
                primaryTypographyProps={{ fontWeight: 600, variant: 'body2' }}
                secondaryTypographyProps={{ variant: 'caption' }}
              />
            </ListItem>
          ))}
        </List>
      </Collapse>
    </Box>
  );
};

export default function MealPlans() {
  const [mealPlans, setMealPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState(null);

  useEffect(() => {
    mealPlanService.getAll().then(res => {
      const plans = res.data.data;
      setMealPlans(plans);
      if (plans.length > 0) setSelectedPlan(plans[0]);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <Box>
      <Skeleton variant="text" width={200} height={40} sx={{ mb: 2 }} />
      <Grid container spacing={2}>
        {[1, 2].map(i => <Grid item xs={12} md={4} key={i}><Skeleton variant="rectangular" height={120} sx={{ borderRadius: 2 }} /></Grid>)}
      </Grid>
    </Box>
  );

  return (
    <Box className="fade-in">
      <Typography variant="h4" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, mb: 1 }}>My Meal Plans</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>Personalized plans created by your dietitian</Typography>

      {mealPlans.length === 0 ? (
        <Alert severity="info" sx={{ borderRadius: 3 }}>
          No meal plans have been assigned yet. Please contact your dietitian.
        </Alert>
      ) : (
        <Grid container spacing={3}>
          {/* Plan list */}
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" fontWeight={700} color="text.secondary" sx={{ mb: 1.5, textTransform: 'uppercase', letterSpacing: 1, fontSize: '0.75rem' }}>
              Your Plans ({mealPlans.length})
            </Typography>
            {mealPlans.map(plan => (
              <Card
                key={plan._id}
                onClick={() => setSelectedPlan(plan)}
                sx={{
                  mb: 1.5, cursor: 'pointer',
                  border: selectedPlan?._id === plan._id ? '2px solid' : '1px solid',
                  borderColor: selectedPlan?._id === plan._id ? 'primary.main' : 'divider',
                  transform: selectedPlan?._id === plan._id ? 'scale(1.01)' : 'none',
                }}
              >
                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <Typography variant="subtitle1" fontWeight={700} sx={{ flex: 1, mr: 1 }}>{plan.title}</Typography>
                    {plan.isActive && <Chip label="Active" size="small" color="success" sx={{ height: 20, fontSize: '10px' }} />}
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    by {plan.dietitianId?.name || 'Your Dietitian'}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 0.5, mt: 1, flexWrap: 'wrap' }}>
                    <Chip label={`${plan.totalCalories} kcal`} size="small" sx={{ height: 18, fontSize: '10px', bgcolor: '#E8F5E9', color: '#2E7D32' }} />
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
                    <AccessTimeIcon sx={{ fontSize: 12, color: 'text.disabled' }} />
                    <Typography variant="caption" color="text.disabled">{dayjs(plan.createdAt).format('DD MMM YYYY')}</Typography>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Grid>

          {/* Plan detail */}
          <Grid item xs={12} md={8}>
            {selectedPlan ? (
              <Card>
                <CardHeader
                  title={selectedPlan.title}
                  subheader={`Created by ${selectedPlan.dietitianId?.name || 'Your Dietitian'} • ${dayjs(selectedPlan.createdAt).format('DD MMM YYYY')}`}
                  action={selectedPlan.isActive ? <Chip label="Active" color="success" /> : <Chip label="Inactive" color="default" />}
                />
                <CardContent>
                  {/* Macro summary */}
                  <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
                    {[
                      ['Total Calories', `${selectedPlan.totalCalories} kcal`, '#2E7D32'],
                      ['Protein', `${selectedPlan.protein?.toFixed(0)}g`, '#43A047'],
                      ['Carbs', `${selectedPlan.carbs?.toFixed(0)}g`, '#1565C0'],
                      ['Fat', `${selectedPlan.fat?.toFixed(0)}g`, '#F57F17'],
                      ['Fiber', `${selectedPlan.fiber?.toFixed(0)}g`, '#6A1B9A'],
                    ].map(([label, value, color]) => (
                      <Box key={label} sx={{ textAlign: 'center', minWidth: 80 }}>
                        <Typography variant="h6" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, color }}>{value}</Typography>
                        <Typography variant="caption" color="text.secondary">{label}</Typography>
                      </Box>
                    ))}
                  </Box>
                  <Divider sx={{ mb: 2 }} />

                  <MealSection title="Breakfast" emoji="🌅" items={selectedPlan.breakfast} />
                  <MealSection title="Lunch" emoji="🍽️" items={selectedPlan.lunch} />
                  <MealSection title="Snacks" emoji="🍎" items={selectedPlan.snacks} />
                  <MealSection title="Dinner" emoji="🌙" items={selectedPlan.dinner} />

                  {selectedPlan.notes && (
                    <Alert severity="info" sx={{ mt: 2, borderRadius: 2 }}>
                      <Typography variant="body2"><strong>Dietitian Notes:</strong> {selectedPlan.notes}</Typography>
                    </Alert>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Box sx={{ textAlign: 'center', py: 8, color: 'text.secondary' }}>
                <RestaurantIcon sx={{ fontSize: 60, mb: 2 }} />
                <Typography>Select a meal plan to view details</Typography>
              </Box>
            )}
          </Grid>
        </Grid>
      )}
    </Box>
  );
}
