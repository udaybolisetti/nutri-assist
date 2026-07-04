const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema(
  {
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      required: true,
    },
    date: {
      type: Date,
      required: true,
      default: () => new Date().setHours(0, 0, 0, 0),
    },
    weight: { type: Number, min: 10, max: 500 }, // kg
    waterIntake: { type: Number, min: 0, max: 20 }, // litres
    caloriesConsumed: { type: Number, min: 0 },
    proteinConsumed: { type: Number, min: 0 },
    carbsConsumed: { type: Number, min: 0 },
    fatConsumed: { type: Number, min: 0 },
    steps: { type: Number, min: 0 },
    exercise: { type: String, trim: true },
    exerciseDuration: { type: Number, min: 0 }, // minutes
    adherence: { type: Number, min: 0, max: 100 }, // % of meal plan followed
    notes: { type: String, maxlength: 500 },
    mood: { type: String, enum: ['great', 'good', 'okay', 'bad', 'terrible'] },
  },
  { timestamps: true }
);

// Compound index: each client has one entry per date
progressSchema.index({ clientId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Progress', progressSchema);
