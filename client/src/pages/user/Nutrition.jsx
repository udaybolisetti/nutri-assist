import { useState, useEffect } from 'react';
import {
  Box, Typography, TextField, Grid, Card, CardContent, Chip,
  InputAdornment, MenuItem, Select, FormControl, InputLabel,
  Button, Alert, Skeleton, Divider, Slider, Tooltip, IconButton,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import CalculateIcon from '@mui/icons-material/Calculate';
import InfoIcon from '@mui/icons-material/Info';
import { nutritionService } from '../../services/index.js';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../store/slices/authSlice.js';
import { ResponsiveContainer, PieChart, Pie, Cell, Legend, Tooltip as RT } from 'recharts';

const MACRO_COLORS = { Protein: '#2E7D32', Carbs: '#1565C0', Fat: '#F57F17', Fiber: '#6A1B9A' };

export default function Nutrition() {
  const user = useSelector(selectCurrentUser);
  const [foods, setFoods] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [quantity, setQuantity] = useState(100);
  const [calculated, setCalculated] = useState(null);
  const [bmrResult, setBmrResult] = useState(null);

  useEffect(() => {
    nutritionService.getFoods().then(res => {
      setFoods(res.data.data);
      setFiltered(res.data.data);
      setCategories(res.data.categories);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let result = foods;
    if (search) result = result.filter(f => f.name.toLowerCase().includes(search.toLowerCase()));
    if (category) result = result.filter(f => f.category === category);
    setFiltered(result);
  }, [search, category, foods]);

  const handleSelect = async (food) => {
    setSelected(food);
    setQuantity(100);
    const res = await nutritionService.calculate({ foodName: food.name, quantity: 100 });
    setCalculated(res.data.data);
  };

  const handleQuantityChange = async (newQty) => {
    setQuantity(newQty);
    if (selected) {
      const res = await nutritionService.calculate({ foodName: selected.name, quantity: newQty });
      setCalculated(res.data.data);
    }
  };

  const calculateBMR = async () => {
    if (!user?.height || !user?.weight || !user?.age || !user?.gender) return;
    const res = await nutritionService.calculateBMR({ weight: user.weight, height: user.height, age: user.age, gender: user.gender, goal: user.goal });
    setBmrResult(res.data.data);
  };

  const macroChartData = calculated ? [
    { name: 'Protein', value: calculated.protein },
    { name: 'Carbs', value: calculated.carbs },
    { name: 'Fat', value: calculated.fat },
    { name: 'Fiber', value: calculated.fiber },
  ].filter(d => d.value > 0) : [];

  return (
    <Box className="fade-in">
      <Typography variant="h4" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, mb: 1 }}>Nutrition Analysis</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>Search foods, calculate macros, and understand your nutrition</Typography>

      <Grid container spacing={3}>
        {/* ── Food Search ── */}
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
                <TextField
                  id="food-search"
                  placeholder="Search foods..." size="small" sx={{ flex: 1, minWidth: 180 }}
                  value={search} onChange={e => setSearch(e.target.value)}
                  InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon color="action" /></InputAdornment> }}
                />
                <FormControl size="small" sx={{ minWidth: 140 }}>
                  <InputLabel>Category</InputLabel>
                  <Select value={category} onChange={e => setCategory(e.target.value)} label="Category" id="food-category">
                    <MenuItem value="">All</MenuItem>
                    {categories.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                  </Select>
                </FormControl>
              </Box>

              {loading ? (
                <Grid container spacing={1.5}>
                  {[1,2,3,4,5,6].map(i => <Grid item xs={12} sm={6} key={i}><Skeleton variant="rectangular" height={70} sx={{ borderRadius: 2 }} /></Grid>)}
                </Grid>
              ) : (
                <Box sx={{ maxHeight: 460, overflowY: 'auto' }}>
                  <Grid container spacing={1.5}>
                    {filtered.map((food, i) => (
                      <Grid item xs={12} sm={6} key={i}>
                        <Box
                          id={`food-item-${i}`}
                          onClick={() => handleSelect(food)}
                          sx={{
                            p: 1.5, borderRadius: 2, border: '1px solid',
                            borderColor: selected?.name === food.name ? 'primary.main' : 'divider',
                            cursor: 'pointer',
                            bgcolor: selected?.name === food.name ? 'action.selected' : 'transparent',
                            transition: 'all 0.2s',
                            '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover', transform: 'scale(1.01)' },
                          }}
                        >
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                            <Typography variant="body2" fontWeight={700} sx={{ flex: 1, mr: 1 }}>{food.name}</Typography>
                            <Chip label={`${food.calories} kcal`} size="small" sx={{ height: 18, fontSize: '10px', bgcolor: '#E8F5E9', color: '#2E7D32', flexShrink: 0 }} />
                          </Box>
                          <Typography variant="caption" color="text.secondary">{food.category} • {food.unit}</Typography>
                          <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5, flexWrap: 'wrap' }}>
                            <Typography variant="caption" sx={{ color: '#2E7D32' }}>P: {food.protein}g</Typography>
                            <Typography variant="caption" sx={{ color: '#1565C0' }}>• C: {food.carbs}g</Typography>
                            <Typography variant="caption" sx={{ color: '#F57F17' }}>• F: {food.fat}g</Typography>
                          </Box>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* ── Nutrition Calculator ── */}
        <Grid item xs={12} md={5}>
          {selected && calculated ? (
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={700} gutterBottom>{selected.name}</Typography>
                <Chip label={selected.category} size="small" sx={{ mb: 2, bgcolor: '#E8F5E9', color: '#2E7D32' }} />

                <Typography variant="body2" color="text.secondary" gutterBottom>Quantity: <strong>{quantity}g</strong></Typography>
                <Slider
                  id="quantity-slider"
                  value={quantity} onChange={(_, v) => handleQuantityChange(v)}
                  min={10} max={500} step={10}
                  marks={[{ value: 100, label: '100g' }, { value: 250, label: '250g' }]}
                  sx={{ mb: 3 }}
                />

                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2, p: 2, borderRadius: 2, bgcolor: 'action.hover' }}>
                  <Box textAlign="center">
                    <Typography variant="h5" fontWeight={800} color="primary">{calculated.calories}</Typography>
                    <Typography variant="caption" color="text.secondary">Calories</Typography>
                  </Box>
                  {[['Protein', calculated.protein, '#2E7D32'], ['Carbs', calculated.carbs, '#1565C0'], ['Fat', calculated.fat, '#F57F17']].map(([n, v, c]) => (
                    <Box key={n} textAlign="center">
                      <Typography variant="h6" fontWeight={700} sx={{ color: c }}>{v}g</Typography>
                      <Typography variant="caption" color="text.secondary">{n}</Typography>
                    </Box>
                  ))}
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                  {[['Fiber', `${calculated.fiber}g`], ['Sugar', `${calculated.sugar}g`], ['Sodium', `${calculated.sodium}mg`]].map(([k, v]) => (
                    <Box key={k}>
                      <Typography variant="caption" color="text.secondary">{k}: </Typography>
                      <Typography variant="caption" fontWeight={600}>{v}</Typography>
                    </Box>
                  ))}
                </Box>

                {macroChartData.length > 0 && (
                  <ResponsiveContainer width="100%" height={160}>
                    <PieChart>
                      <Pie data={macroChartData} innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">
                        {macroChartData.map((entry, i) => <Cell key={i} fill={MACRO_COLORS[entry.name]} />)}
                      </Pie>
                      <RT formatter={(v) => [`${v}g`]} contentStyle={{ borderRadius: 10 }} />
                      <Legend formatter={(v) => <span style={{ fontSize: 11 }}>{v}</span>} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card sx={{ mb: 2 }}>
              <CardContent sx={{ textAlign: 'center', py: 5 }}>
                <Typography sx={{ fontSize: 48, mb: 1 }}>🔍</Typography>
                <Typography variant="h6" fontWeight={700}>Select a Food</Typography>
                <Typography variant="body2" color="text.secondary">Click any food to calculate nutrition for your portion size</Typography>
              </CardContent>
            </Card>
          )}

          {/* BMR Calculator */}
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={700} gutterBottom>BMR & Calorie Goal</Typography>
              {bmrResult ? (
                <Box>
                  {[['BMR', `${bmrResult.bmr} kcal/day`, '#2E7D32'], ['TDEE', `${bmrResult.tdee} kcal/day`, '#43A047'], ['Daily Goal', `${bmrResult.dailyCalories} kcal/day`, '#F57F17'], ['BMI', `${bmrResult.bmi} (${bmrResult.bmiCategory})`, '#1565C0']].map(([k, v, c]) => (
                    <Box key={k} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.75, borderBottom: '1px solid', borderColor: 'divider' }}>
                      <Typography variant="body2" color="text.secondary">{k}</Typography>
                      <Typography variant="body2" fontWeight={700} sx={{ color: c }}>{v}</Typography>
                    </Box>
                  ))}
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>Macros: P {bmrResult.macros.protein}g • C {bmrResult.macros.carbs}g • F {bmrResult.macros.fat}g</Typography>
                </Box>
              ) : (
                <Box>
                  {!user?.height && <Alert severity="info" sx={{ mb: 2, borderRadius: 2, fontSize: '0.75rem' }}>Update your profile with height, weight, age and gender to calculate.</Alert>}
                  <Button id="calc-bmr-btn" variant="outlined" fullWidth startIcon={<CalculateIcon />} onClick={calculateBMR} disabled={!user?.height} sx={{ borderRadius: 2 }}>
                    Calculate My Calorie Needs
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
