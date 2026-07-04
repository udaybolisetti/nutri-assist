// User roles
const ROLES = {
  USER: 'user',
  DIETITIAN: 'dietitian',
  ADMIN: 'admin',
};

// Appointment statuses
const APPOINTMENT_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

// Food database — 25 common foods with full macro profiles
const FOOD_DATABASE = [
  { name: 'Rice (cooked)', category: 'Grains', unit: '100g', calories: 130, protein: 2.7, carbs: 28.2, fat: 0.3, fiber: 0.4, sugar: 0, sodium: 1 },
  { name: 'Egg (whole)', category: 'Protein', unit: '1 large (50g)', calories: 78, protein: 6.3, carbs: 0.6, fat: 5.3, fiber: 0, sugar: 0.6, sodium: 62 },
  { name: 'Chicken Breast', category: 'Protein', unit: '100g', calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0, sugar: 0, sodium: 74 },
  { name: 'Apple', category: 'Fruits', unit: '1 medium (182g)', calories: 95, protein: 0.5, carbs: 25, fat: 0.3, fiber: 4.4, sugar: 19, sodium: 2 },
  { name: 'Banana', category: 'Fruits', unit: '1 medium (118g)', calories: 105, protein: 1.3, carbs: 27, fat: 0.4, fiber: 3.1, sugar: 14, sodium: 1 },
  { name: 'Milk (full fat)', category: 'Dairy', unit: '1 cup (244ml)', calories: 149, protein: 8, carbs: 11.7, fat: 8, fiber: 0, sugar: 12.3, sodium: 105 },
  { name: 'Paneer', category: 'Dairy', unit: '100g', calories: 265, protein: 18.3, carbs: 1.2, fat: 20.8, fiber: 0, sugar: 1.2, sodium: 28 },
  { name: 'Oats', category: 'Grains', unit: '100g (dry)', calories: 389, protein: 16.9, carbs: 66.3, fat: 6.9, fiber: 10.6, sugar: 0, sodium: 2 },
  { name: 'Salmon (cooked)', category: 'Protein', unit: '100g', calories: 208, protein: 20.4, carbs: 0, fat: 13.4, fiber: 0, sugar: 0, sodium: 59 },
  { name: 'Dal (Lentils, cooked)', category: 'Legumes', unit: '100g', calories: 116, protein: 9, carbs: 20, fat: 0.4, fiber: 7.9, sugar: 1.8, sodium: 2 },
  { name: 'Whole Wheat Bread', category: 'Grains', unit: '1 slice (28g)', calories: 69, protein: 3.6, carbs: 12, fat: 1, fiber: 1.9, sugar: 1.4, sodium: 132 },
  { name: 'Curd / Yogurt', category: 'Dairy', unit: '100g', calories: 98, protein: 11, carbs: 3.4, fat: 4.7, fiber: 0, sugar: 3.4, sodium: 36 },
  { name: 'Sweet Potato', category: 'Vegetables', unit: '100g', calories: 86, protein: 1.6, carbs: 20.1, fat: 0.1, fiber: 3, sugar: 4.2, sodium: 55 },
  { name: 'Almonds', category: 'Nuts & Seeds', unit: '28g (1 oz)', calories: 164, protein: 6, carbs: 6.1, fat: 14.2, fiber: 3.5, sugar: 1.2, sodium: 0 },
  { name: 'Orange', category: 'Fruits', unit: '1 medium (130g)', calories: 62, protein: 1.2, carbs: 15.4, fat: 0.2, fiber: 3.1, sugar: 12.2, sodium: 0 },
  { name: 'Spinach (raw)', category: 'Vegetables', unit: '100g', calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4, fiber: 2.2, sugar: 0.4, sodium: 79 },
  { name: 'Tomato', category: 'Vegetables', unit: '1 medium (123g)', calories: 22, protein: 1.1, carbs: 4.8, fat: 0.2, fiber: 1.5, sugar: 3.2, sodium: 6 },
  { name: 'Carrot', category: 'Vegetables', unit: '100g', calories: 41, protein: 0.9, carbs: 9.6, fat: 0.2, fiber: 2.8, sugar: 4.7, sodium: 69 },
  { name: 'Chickpeas (cooked)', category: 'Legumes', unit: '100g', calories: 164, protein: 8.9, carbs: 27.4, fat: 2.6, fiber: 7.6, sugar: 4.8, sodium: 7 },
  { name: 'Brown Rice', category: 'Grains', unit: '100g (cooked)', calories: 111, protein: 2.6, carbs: 22.9, fat: 0.9, fiber: 1.8, sugar: 0.4, sodium: 5 },
  { name: 'Quinoa (cooked)', category: 'Grains', unit: '100g', calories: 120, protein: 4.4, carbs: 21.3, fat: 1.9, fiber: 2.8, sugar: 0.9, sodium: 7 },
  { name: 'Avocado', category: 'Fruits', unit: '100g', calories: 160, protein: 2, carbs: 8.5, fat: 14.7, fiber: 6.7, sugar: 0.7, sodium: 7 },
  { name: 'Broccoli (cooked)', category: 'Vegetables', unit: '100g', calories: 35, protein: 2.4, carbs: 7.2, fat: 0.4, fiber: 3.3, sugar: 1.7, sodium: 41 },
  { name: 'Cottage Cheese', category: 'Dairy', unit: '100g', calories: 98, protein: 11.1, carbs: 3.4, fat: 4.3, fiber: 0, sugar: 2.7, sodium: 364 },
  { name: 'Peanut Butter', category: 'Nuts & Seeds', unit: '2 tbsp (32g)', calories: 191, protein: 7.1, carbs: 6.9, fat: 16.4, fiber: 1.8, sugar: 3, sodium: 136 },
];

// Activity levels with multipliers
const ACTIVITY_LEVELS = {
  sedentary: { label: 'Sedentary (little/no exercise)', multiplier: 1.2 },
  light: { label: 'Lightly active (1-3 days/week)', multiplier: 1.375 },
  moderate: { label: 'Moderately active (3-5 days/week)', multiplier: 1.55 },
  active: { label: 'Very active (6-7 days/week)', multiplier: 1.725 },
  extra: { label: 'Extra active (physical job)', multiplier: 1.9 },
};

// Fitness goals
const GOALS = ['lose_weight', 'gain_muscle', 'maintain_weight', 'improve_health', 'increase_energy'];

module.exports = { ROLES, APPOINTMENT_STATUS, FOOD_DATABASE, ACTIVITY_LEVELS, GOALS };
