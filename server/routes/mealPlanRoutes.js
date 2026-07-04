const express = require('express');
const router = express.Router();
const { getMealPlans, getMealPlan, createMealPlan, updateMealPlan, deleteMealPlan, getTodaysMealPlan } = require('../controllers/mealPlanController');
const { protect, authorizeRoles } = require('../middleware/auth');

router.get('/', protect, getMealPlans);
router.get('/today', protect, authorizeRoles('user'), getTodaysMealPlan);
router.get('/:id', protect, getMealPlan);
router.post('/', protect, authorizeRoles('admin', 'dietitian'), createMealPlan);
router.put('/:id', protect, authorizeRoles('admin', 'dietitian'), updateMealPlan);
router.delete('/:id', protect, authorizeRoles('admin', 'dietitian'), deleteMealPlan);

module.exports = router;
