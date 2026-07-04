const MealPlan = require('../models/MealPlan');
const Client = require('../models/Client');
const Notification = require('../models/Notification');

// @desc    Get meal plans
// @route   GET /api/meal-plans
// @access  Dietitian (own), User (own assigned), Admin
const getMealPlans = async (req, res) => {
  const { page = 1, limit = 10, isActive } = req.query;
  let query = {};

  if (req.user.role === 'dietitian') {
    query.dietitianId = req.user._id;
  } else if (req.user.role === 'user') {
    const client = await Client.findOne({ userId: req.user._id });
    if (!client) return res.status(200).json({ success: true, count: 0, data: [] });
    query.clientId = client._id;
  }

  if (isActive !== undefined) query.isActive = isActive === 'true';

  const total = await MealPlan.countDocuments(query);
  const mealPlans = await MealPlan.find(query)
    .populate('clientId')
    .populate('dietitianId', 'name email')
    .sort('-createdAt')
    .limit(limit * 1)
    .skip((page - 1) * limit);

  res.status(200).json({
    success: true,
    count: mealPlans.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit),
    data: mealPlans,
  });
};

// @desc    Get single meal plan
// @route   GET /api/meal-plans/:id
// @access  Private
const getMealPlan = async (req, res) => {
  const mealPlan = await MealPlan.findById(req.params.id)
    .populate('clientId')
    .populate('dietitianId', 'name email');

  if (!mealPlan) {
    return res.status(404).json({ success: false, message: 'Meal plan not found' });
  }

  res.status(200).json({ success: true, data: mealPlan });
};

// @desc    Create meal plan
// @route   POST /api/meal-plans
// @access  Dietitian, Admin
const createMealPlan = async (req, res) => {
  req.body.dietitianId = req.user._id;

  const client = await Client.findById(req.body.clientId);
  if (!client) {
    return res.status(404).json({ success: false, message: 'Client not found' });
  }

  const mealPlan = await MealPlan.create(req.body);

  // Notify client
  await Notification.create({
    userId: client.userId,
    title: 'New Meal Plan Assigned 🍽️',
    message: `Your dietitian has created a new meal plan: "${mealPlan.title}"`,
    type: 'meal_plan',
    link: `/meal-plans`,
  });

  res.status(201).json({ success: true, message: 'Meal plan created', data: mealPlan });
};

// @desc    Update meal plan
// @route   PUT /api/meal-plans/:id
// @access  Dietitian (own), Admin
const updateMealPlan = async (req, res) => {
  let mealPlan = await MealPlan.findById(req.params.id);

  if (!mealPlan) {
    return res.status(404).json({ success: false, message: 'Meal plan not found' });
  }

  if (req.user.role === 'dietitian' && mealPlan.dietitianId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized to edit this meal plan' });
  }

  // Use save to trigger pre-save macro calculation
  Object.assign(mealPlan, req.body);
  await mealPlan.save();

  res.status(200).json({ success: true, message: 'Meal plan updated', data: mealPlan });
};

// @desc    Delete meal plan
// @route   DELETE /api/meal-plans/:id
// @access  Dietitian (own), Admin
const deleteMealPlan = async (req, res) => {
  const mealPlan = await MealPlan.findById(req.params.id);

  if (!mealPlan) {
    return res.status(404).json({ success: false, message: 'Meal plan not found' });
  }

  if (req.user.role === 'dietitian' && mealPlan.dietitianId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  await MealPlan.findByIdAndDelete(req.params.id);
  res.status(200).json({ success: true, message: 'Meal plan deleted' });
};

// @desc    Get today's active meal plan for a user
// @route   GET /api/meal-plans/today
// @access  User
const getTodaysMealPlan = async (req, res) => {
  const client = await Client.findOne({ userId: req.user._id });
  if (!client) {
    return res.status(200).json({ success: true, data: null });
  }

  const mealPlan = await MealPlan.findOne({
    clientId: client._id,
    isActive: true,
  }).sort('-createdAt').populate('dietitianId', 'name email');

  res.status(200).json({ success: true, data: mealPlan });
};

module.exports = { getMealPlans, getMealPlan, createMealPlan, updateMealPlan, deleteMealPlan, getTodaysMealPlan };
