import { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Button, Grid, TextField, MenuItem,
  Select, InputLabel, FormControl, IconButton, Alert, Chip, Divider,
  Dialog, DialogTitle, DialogContent, DialogActions, CircularProgress,
  Accordion, AccordionSummary, AccordionDetails, Tooltip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { mealPlanService, clientService } from '../../services/index.js';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../store/slices/authSlice.js';
import { useToast } from '../../hooks/useToast.jsx';
import { FOOD_DATABASE } from '../../utils/constants.js';
import dayjs from 'dayjs';

const MealFields = ({ control, register, name, label }) => {
  const { fields, append, remove } = useFieldArray({ control, name });
  return (
    <Box sx={{ mb: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="subtitle2" fontWeight={700}>{label}</Typography>
        <Button size="small" startIcon={<AddIcon />} onClick={() => append({ foodName: '', quantity: 100, unit: 'g', calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 })}>
          Add
        </Button>
      </Box>
      {fields.map((field, i) => (
        <Box key={field.id} sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <Controller name={`${name}.${i}.foodName`} control={control} render={({ field: f }) => (
            <TextField {...f} size="small" label="Food" select sx={{ flex: 2, minWidth: 130 }}>
              {FOOD_DATABASE.map(food => <MenuItem key={food.name} value={food.name}>{food.name}</MenuItem>)}
            </TextField>
          )} />
          <TextField {...register(`${name}.${i}.quantity`)} size="small" label="Qty (g)" type="number" sx={{ width: 80 }} />
          <TextField {...register(`${name}.${i}.calories`)} size="small" label="Kcal" type="number" sx={{ width: 70 }} />
          <TextField {...register(`${name}.${i}.protein`)} size="small" label="P(g)" type="number" sx={{ width: 65 }} />
          <TextField {...register(`${name}.${i}.carbs`)} size="small" label="C(g)" type="number" sx={{ width: 65 }} />
          <TextField {...register(`${name}.${i}.fat`)} size="small" label="F(g)" type="number" sx={{ width: 65 }} />
          <IconButton onClick={() => remove(i)} color="error" size="small" sx={{ mt: 0.5 }}><DeleteIcon fontSize="small" /></IconButton>
        </Box>
      ))}
      {fields.length === 0 && <Typography variant="caption" color="text.secondary">No items. Click Add to start.</Typography>}
    </Box>
  );
};

export default function DietitianMealPlans() {
  const user = useSelector(selectCurrentUser);
  const toast = useToast();
  const [mealPlans, setMealPlans] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const { register, handleSubmit, control, reset, setValue } = useForm({
    defaultValues: { breakfast: [], lunch: [], snacks: [], dinner: [] }
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [mpRes, cRes] = await Promise.all([mealPlanService.getAll(), clientService.getAll()]);
      setMealPlans(mpRes.data.data);
      setClients(cRes.data.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const openCreate = () => { setEditing(null); reset({ breakfast: [], lunch: [], snacks: [], dinner: [] }); setOpen(true); };
  const openEdit = (plan) => {
    setEditing(plan);
    reset({ ...plan, clientId: plan.clientId?._id || plan.clientId });
    setOpen(true);
  };

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      if (editing) {
        await mealPlanService.update(editing._id, data);
        toast.success('Meal plan updated!');
      } else {
        await mealPlanService.create(data);
        toast.success('Meal plan created and client notified! ✅');
      }
      setOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await mealPlanService.delete(id);
      toast.success('Meal plan deleted');
      setMealPlans(prev => prev.filter(p => p._id !== id));
    } catch { toast.error('Delete failed'); }
    setDeleteId(null);
  };

  return (
    <Box className="fade-in">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800 }}>Meal Plans</Typography>
          <Typography color="text.secondary">{mealPlans.length} plans created</Typography>
        </Box>
        <Button id="create-plan-btn" variant="contained" startIcon={<AddIcon />} onClick={openCreate} sx={{ borderRadius: 2.5 }}>
          Create Plan
        </Button>
      </Box>

      {mealPlans.length === 0 && !loading ? (
        <Alert severity="info" sx={{ borderRadius: 3 }}>No meal plans yet. Create one to get started.</Alert>
      ) : (
        <Grid container spacing={2}>
          {mealPlans.map(plan => (
            <Grid item xs={12} md={6} key={plan._id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 1 }}>
                    <Box sx={{ flex: 1, mr: 1 }}>
                      <Typography variant="subtitle1" fontWeight={700}>{plan.title}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        Client: {plan.clientId?.userId?.name || 'Unknown'} • {dayjs(plan.createdAt).format('DD MMM YYYY')}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      {plan.isActive && <Chip label="Active" size="small" color="success" sx={{ height: 20 }} />}
                      <IconButton id={`edit-plan-${plan._id}`} size="small" onClick={() => openEdit(plan)}><EditIcon fontSize="small" /></IconButton>
                      <IconButton id={`delete-plan-${plan._id}`} size="small" color="error" onClick={() => setDeleteId(plan._id)}><DeleteIcon fontSize="small" /></IconButton>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {[['🔥', plan.totalCalories, 'kcal'], ['💪', plan.protein?.toFixed(0), 'g protein'], ['🌾', plan.carbs?.toFixed(0), 'g carbs'], ['🥑', plan.fat?.toFixed(0), 'g fat']].map(([emoji, val, unit]) => (
                      <Chip key={unit} label={`${emoji} ${val || 0}${unit}`} size="small" sx={{ height: 20, fontSize: '10px', bgcolor: '#E8F5E9', color: '#2E7D32' }} />
                    ))}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700 }}>
          {editing ? 'Edit Meal Plan' : 'Create New Meal Plan'}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={12} sm={8}>
              <TextField id="plan-title" fullWidth label="Plan Title" size="small" {...register('title', { required: true })} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <Controller name="clientId" control={control} render={({ field }) => (
                <FormControl fullWidth size="small">
                  <InputLabel>Client</InputLabel>
                  <Select {...field} label="Client" id="plan-client">
                    {clients.map(c => <MenuItem key={c._id} value={c._id}>{c.userId?.name || 'Unknown'}</MenuItem>)}
                  </Select>
                </FormControl>
              )} />
            </Grid>
            <Grid item xs={12}>
              <TextField id="plan-desc" fullWidth label="Description (optional)" size="small" {...register('description')} />
            </Grid>
          </Grid>
          <Divider sx={{ mb: 2 }} />
          <MealFields control={control} register={register} name="breakfast" label="🌅 Breakfast" />
          <MealFields control={control} register={register} name="lunch" label="🍽️ Lunch" />
          <MealFields control={control} register={register} name="snacks" label="🍎 Snacks" />
          <MealFields control={control} register={register} name="dinner" label="🌙 Dinner" />
          <Divider sx={{ my: 2 }} />
          <TextField id="plan-notes" fullWidth label="Notes for Client" multiline rows={2} size="small" {...register('notes')} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button id="save-plan-btn" variant="contained" onClick={handleSubmit(onSubmit)} disabled={saving} sx={{ borderRadius: 2.5 }}>
            {saving ? <CircularProgress size={20} color="inherit" /> : editing ? 'Update Plan' : 'Create Plan'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)} PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle fontWeight={700}>Delete Meal Plan?</DialogTitle>
        <DialogContent><Typography>This action cannot be undone.</Typography></DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button id="confirm-delete-btn" variant="contained" color="error" onClick={() => handleDelete(deleteId)} sx={{ borderRadius: 2 }}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
