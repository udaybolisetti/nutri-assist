const mongoose = require('mongoose');
const { ACTIVITY_LEVELS } = require('../config/constants');

const clientSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    dietitianId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    medicalConditions: [{ type: String, trim: true }],
    allergies: [{ type: String, trim: true }],
    foodPreference: {
      type: String,
      enum: ['vegetarian', 'vegan', 'non-vegetarian', 'pescatarian', 'keto', 'paleo'],
      default: 'non-vegetarian',
    },
    activityLevel: {
      type: String,
      enum: Object.keys(ACTIVITY_LEVELS),
      default: 'moderate',
    },
    BMI: { type: Number },
    dailyCalories: { type: Number }, // recommended daily calorie intake
    notes: { type: String, maxlength: 1000 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);
clientSchema.index({ dietitianId: 1 });

module.exports = mongoose.model('Client', clientSchema);
