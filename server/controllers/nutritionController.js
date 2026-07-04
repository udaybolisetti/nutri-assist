const { FOOD_DATABASE } = require('../config/constants');

// @desc    Get all foods or search
// @route   GET /api/nutrition/foods
// @access  Private
const getFoods = async (req, res) => {
  const { search, category } = req.query;
  let foods = [...FOOD_DATABASE];

  if (search) {
    foods = foods.filter(f => f.name.toLowerCase().includes(search.toLowerCase()));
  }

  if (category) {
    foods = foods.filter(f => f.category.toLowerCase() === category.toLowerCase());
  }

  const categories = [...new Set(FOOD_DATABASE.map(f => f.category))];

  res.status(200).json({ success: true, count: foods.length, categories, data: foods });
};

// @desc    Calculate nutrition for a food + quantity
// @route   POST /api/nutrition/calculate
// @access  Private
const calculateNutrition = async (req, res) => {
  const { foodName, quantity } = req.body;

  const food = FOOD_DATABASE.find(f => f.name.toLowerCase() === foodName.toLowerCase());

  if (!food) {
    return res.status(404).json({ success: false, message: 'Food not found in database' });
  }

  // Base values are per 100g or per unit — scale by quantity
  const scale = quantity / 100;

  const result = {
    foodName: food.name,
    quantity,
    unit: 'g',
    calories: Math.round(food.calories * scale),
    protein: parseFloat((food.protein * scale).toFixed(1)),
    carbs: parseFloat((food.carbs * scale).toFixed(1)),
    fat: parseFloat((food.fat * scale).toFixed(1)),
    fiber: parseFloat((food.fiber * scale).toFixed(1)),
    sugar: parseFloat((food.sugar * scale).toFixed(1)),
    sodium: parseFloat((food.sodium * scale).toFixed(1)),
  };

  res.status(200).json({ success: true, data: result });
};

// @desc    Calculate BMR and daily calorie goal
// @route   POST /api/nutrition/bmr
// @access  Private
const calculateBMR = async (req, res) => {
  const { weight, height, age, gender, activityLevel = 'moderate', goal } = req.body;

  if (!weight || !height || !age || !gender) {
    return res.status(400).json({ success: false, message: 'weight, height, age, and gender are required' });
  }

  // Mifflin-St Jeor Equation
  let bmr;
  if (gender === 'male') {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  }

  const activityMultipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    extra: 1.9,
  };

  const tdee = bmr * (activityMultipliers[activityLevel] || 1.55);

  // Adjust for goal
  let dailyCalories = tdee;
  if (goal === 'lose_weight') dailyCalories = tdee - 500;
  if (goal === 'gain_muscle') dailyCalories = tdee + 300;

  const heightM = height / 100;
  const bmi = parseFloat((weight / (heightM * heightM)).toFixed(1));

  let bmiCategory;
  if (bmi < 18.5) bmiCategory = 'Underweight';
  else if (bmi < 25) bmiCategory = 'Normal';
  else if (bmi < 30) bmiCategory = 'Overweight';
  else bmiCategory = 'Obese';

  res.status(200).json({
    success: true,
    data: {
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      dailyCalories: Math.round(dailyCalories),
      bmi,
      bmiCategory,
      macros: {
        protein: Math.round((dailyCalories * 0.3) / 4), // 30% protein, 4 cal/g
        carbs: Math.round((dailyCalories * 0.4) / 4),   // 40% carbs
        fat: Math.round((dailyCalories * 0.3) / 9),     // 30% fat, 9 cal/g
      },
    },
  });
};

module.exports = { getFoods, calculateNutrition, calculateBMR };
