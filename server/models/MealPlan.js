const mongoose = require('mongoose');

const mealItemSchema = new mongoose.Schema({
  foodName: { type: String, required: true, trim: true },
  quantity: { type: Number, required: true },
  unit: { type: String, default: 'g' },
  calories: { type: Number, default: 0 },
  protein: { type: Number, default: 0 },
  carbs: { type: Number, default: 0 },
  fat: { type: Number, default: 0 },
  fiber: { type: Number, default: 0 },
}, { _id: false });

const mealPlanSchema = new mongoose.Schema(
  {
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      required: true,
    },
    dietitianId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Meal plan title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: { type: String, maxlength: 500 },
    breakfast: [mealItemSchema],
    lunch: [mealItemSchema],
    snacks: [mealItemSchema],
    dinner: [mealItemSchema],
    // Calculated totals
    totalCalories: { type: Number, default: 0 },
    protein: { type: Number, default: 0 },
    carbs: { type: Number, default: 0 },
    fat: { type: Number, default: 0 },
    fiber: { type: Number, default: 0 },
    notes: { type: String, maxlength: 1000 },
    isActive: { type: Boolean, default: true },
    startDate: { type: Date },
    endDate: { type: Date },
  },
  { timestamps: true }
);

// Auto-calculate macros before saving
mealPlanSchema.pre('save', function (next) {
  const allMeals = [...this.breakfast, ...this.lunch, ...this.snacks, ...this.dinner];
  this.totalCalories = allMeals.reduce((sum, item) => sum + (item.calories || 0), 0);
  this.protein = allMeals.reduce((sum, item) => sum + (item.protein || 0), 0);
  this.carbs = allMeals.reduce((sum, item) => sum + (item.carbs || 0), 0);
  this.fat = allMeals.reduce((sum, item) => sum + (item.fat || 0), 0);
  this.fiber = allMeals.reduce((sum, item) => sum + (item.fiber || 0), 0);
  next();
});

mealPlanSchema.index({ clientId: 1 });
mealPlanSchema.index({ dietitianId: 1 });
mealPlanSchema.index({ isActive: 1 });

module.exports = mongoose.model('MealPlan', mealPlanSchema);
