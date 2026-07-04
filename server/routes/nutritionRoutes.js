const express = require('express');
const router = express.Router();
const { getFoods, calculateNutrition, calculateBMR } = require('../controllers/nutritionController');
const { protect } = require('../middleware/auth');

router.get('/foods', protect, getFoods);
router.post('/calculate', protect, calculateNutrition);
router.post('/bmr', protect, calculateBMR);

module.exports = router;
