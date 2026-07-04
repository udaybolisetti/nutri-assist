require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const Client = require('../models/Client');
const MealPlan = require('../models/MealPlan');
const Progress = require('../models/Progress');
const Appointment = require('../models/Appointment');
const Notification = require('../models/Notification');

const seed = async () => {
  console.log('🌱 Starting database seed...\n');

  // Clear existing data
  await Promise.all([
    User.deleteMany({}),
    Client.deleteMany({}),
    MealPlan.deleteMany({}),
    Progress.deleteMany({}),
    Appointment.deleteMany({}),
    Notification.deleteMany({}),
  ]);
  console.log('🗑  Cleared existing data');

  // ─── Create Admin ────────────────────────────────────────────────
  const admin = await User.create({
    name: 'Super Admin',
    email: 'admin@nutri-assist.com',
    password: 'Admin@1234',
    role: 'admin',
    isApproved: true,
    isVerified: true,
    phone: '+91-9000000001',
    age: 35,
    gender: 'male',
  });
  console.log('✅ Admin created:', admin.email);

  // ─── Create Dietitians ───────────────────────────────────────────
  const dietitian1 = await User.create({
    name: 'Dr. Priya Sharma',
    email: 'priya@nutri-assist.com',
    password: 'Diet@1234',
    role: 'dietitian',
    isApproved: true,
    isVerified: true,
    phone: '+91-9000000002',
    age: 32,
    gender: 'female',
  });

  const dietitian2 = await User.create({
    name: 'Dr. Rahul Verma',
    email: 'rahul@nutri-assist.com',
    password: 'Diet@1234',
    role: 'dietitian',
    isApproved: true,
    isVerified: true,
    phone: '+91-9000000003',
    age: 38,
    gender: 'male',
  });
  console.log('✅ Dietitians created');

  // ─── Create Users ─────────────────────────────────────────────────
  const usersData = [
    { name: 'Arjun Patel', email: 'arjun@example.com', password: 'User@1234', age: 28, gender: 'male', height: 175, weight: 78, goal: 'lose_weight', phone: '+91-9000000004' },
    { name: 'Sneha Gupta', email: 'sneha@example.com', password: 'User@1234', age: 24, gender: 'female', height: 162, weight: 58, goal: 'maintain_weight', phone: '+91-9000000005' },
    { name: 'Vikram Singh', email: 'vikram@example.com', password: 'User@1234', age: 35, gender: 'male', height: 180, weight: 90, goal: 'gain_muscle', phone: '+91-9000000006' },
    { name: 'Anjali Mehta', email: 'anjali@example.com', password: 'User@1234', age: 30, gender: 'female', height: 158, weight: 65, goal: 'lose_weight', phone: '+91-9000000007' },
    { name: 'Rohan Das', email: 'rohan@example.com', password: 'User@1234', age: 22, gender: 'male', height: 170, weight: 68, goal: 'gain_muscle', phone: '+91-9000000008' },
  ];

  const createdUsers = [];
  for (const u of usersData) {
    const user = await User.create({ ...u, role: 'user', isApproved: true, isVerified: true });
    createdUsers.push(user);
  }
  console.log('✅ Users created:', createdUsers.length);

  // ─── Create Client profiles ───────────────────────────────────────
  const clientsData = [
    { userId: createdUsers[0]._id, dietitianId: dietitian1._id, foodPreference: 'non-vegetarian', activityLevel: 'moderate', medicalConditions: ['Type 2 Diabetes'], BMI: 25.5, dailyCalories: 1800 },
    { userId: createdUsers[1]._id, dietitianId: dietitian1._id, foodPreference: 'vegetarian', activityLevel: 'light', medicalConditions: [], BMI: 22.1, dailyCalories: 1600 },
    { userId: createdUsers[2]._id, dietitianId: dietitian2._id, foodPreference: 'non-vegetarian', activityLevel: 'active', medicalConditions: [], BMI: 27.8, dailyCalories: 2500 },
    { userId: createdUsers[3]._id, dietitianId: dietitian2._id, foodPreference: 'vegetarian', activityLevel: 'moderate', medicalConditions: ['Hypothyroidism'], allergies: ['Gluten'], BMI: 26.1, dailyCalories: 1700 },
    { userId: createdUsers[4]._id, dietitianId: dietitian1._id, foodPreference: 'non-vegetarian', activityLevel: 'extra', medicalConditions: [], BMI: 23.5, dailyCalories: 2200 },
  ];

  const createdClients = [];
  for (const c of clientsData) {
    const client = await Client.create(c);
    createdClients.push(client);
  }
  console.log('✅ Client profiles created');

  // ─── Create Meal Plans ────────────────────────────────────────────
  const mealPlan1 = await MealPlan.create({
    clientId: createdClients[0]._id,
    dietitianId: dietitian1._id,
    title: 'Weight Loss Plan - Week 1',
    description: 'Low-carb, high-protein plan for sustainable weight loss',
    breakfast: [
      { foodName: 'Oats', quantity: 80, unit: 'g', calories: 311, protein: 13.5, carbs: 53, fat: 5.5, fiber: 8.5 },
      { foodName: 'Milk (full fat)', quantity: 200, unit: 'ml', calories: 122, protein: 6.5, carbs: 9.6, fat: 6.5, fiber: 0 },
    ],
    lunch: [
      { foodName: 'Rice (cooked)', quantity: 150, unit: 'g', calories: 195, protein: 4, carbs: 42.3, fat: 0.4, fiber: 0.6 },
      { foodName: 'Dal (Lentils, cooked)', quantity: 200, unit: 'g', calories: 232, protein: 18, carbs: 40, fat: 0.8, fiber: 15.8 },
    ],
    snacks: [
      { foodName: 'Apple', quantity: 150, unit: 'g', calories: 78, protein: 0.4, carbs: 20.5, fat: 0.2, fiber: 3.6 },
    ],
    dinner: [
      { foodName: 'Chicken Breast', quantity: 200, unit: 'g', calories: 330, protein: 62, carbs: 0, fat: 7.2, fiber: 0 },
      { foodName: 'Broccoli (cooked)', quantity: 150, unit: 'g', calories: 52, protein: 3.6, carbs: 10.8, fat: 0.6, fiber: 4.9 },
    ],
    notes: 'Drink at least 2.5L of water daily. Avoid processed sugars.',
    isActive: true,
  });

  const mealPlan2 = await MealPlan.create({
    clientId: createdClients[2]._id,
    dietitianId: dietitian2._id,
    title: 'Muscle Gain Plan - High Protein',
    breakfast: [
      { foodName: 'Egg (whole)', quantity: 300, unit: 'g', calories: 468, protein: 37.8, carbs: 3.6, fat: 31.8, fiber: 0 },
      { foodName: 'Whole Wheat Bread', quantity: 84, unit: 'g', calories: 207, protein: 10.8, carbs: 36, fat: 3, fiber: 5.7 },
    ],
    lunch: [
      { foodName: 'Chicken Breast', quantity: 250, unit: 'g', calories: 412, protein: 77.5, carbs: 0, fat: 9, fiber: 0 },
      { foodName: 'Brown Rice', quantity: 200, unit: 'g', calories: 222, protein: 5.2, carbs: 45.8, fat: 1.8, fiber: 3.6 },
    ],
    snacks: [
      { foodName: 'Peanut Butter', quantity: 64, unit: 'g', calories: 382, protein: 14.2, carbs: 13.8, fat: 32.8, fiber: 3.6 },
      { foodName: 'Banana', quantity: 120, unit: 'g', calories: 107, protein: 1.3, carbs: 27.5, fat: 0.4, fiber: 3.1 },
    ],
    dinner: [
      { foodName: 'Salmon (cooked)', quantity: 200, unit: 'g', calories: 416, protein: 40.8, carbs: 0, fat: 26.8, fiber: 0 },
      { foodName: 'Sweet Potato', quantity: 200, unit: 'g', calories: 172, protein: 3.2, carbs: 40.2, fat: 0.2, fiber: 6 },
    ],
    notes: 'Post-workout protein shake recommended. Train 5 days/week.',
    isActive: true,
  });
  console.log('✅ Meal plans created');

  // ─── Create Progress Data (last 30 days) ─────────────────────────
  const progressEntries = [];
  for (let i = 29; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);

    // Client 1 (Arjun - weight loss)
    progressEntries.push({
      clientId: createdClients[0]._id,
      date,
      weight: 78 - (29 - i) * 0.15 + (Math.random() - 0.5) * 0.3,
      waterIntake: 2 + Math.random() * 1.5,
      caloriesConsumed: 1700 + Math.round(Math.random() * 400 - 200),
      proteinConsumed: 120 + Math.round(Math.random() * 30 - 15),
      carbsConsumed: 180 + Math.round(Math.random() * 40 - 20),
      fatConsumed: 50 + Math.round(Math.random() * 15 - 7),
      steps: 7000 + Math.round(Math.random() * 5000),
      adherence: 70 + Math.round(Math.random() * 30),
    });

    // Client 3 (Vikram - muscle gain)
    progressEntries.push({
      clientId: createdClients[2]._id,
      date,
      weight: 90 + (29 - i) * 0.1 + (Math.random() - 0.5) * 0.2,
      waterIntake: 3 + Math.random() * 1,
      caloriesConsumed: 2400 + Math.round(Math.random() * 300 - 150),
      proteinConsumed: 180 + Math.round(Math.random() * 30 - 15),
      steps: 10000 + Math.round(Math.random() * 4000),
      adherence: 80 + Math.round(Math.random() * 20),
    });
  }

  // Insert in batches to respect unique index
  for (const entry of progressEntries) {
    try {
      await Progress.create(entry);
    } catch (e) {
      // Skip duplicates
    }
  }
  console.log('✅ Progress data created (last 30 days)');

  // ─── Create Appointments ─────────────────────────────────────────
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  await Appointment.insertMany([
    { clientId: createdClients[0]._id, dietitianId: dietitian1._id, date: tomorrow, status: 'confirmed', remarks: 'Monthly check-in' },
    { clientId: createdClients[1]._id, dietitianId: dietitian1._id, date: new Date(Date.now() + 3 * 86400000), status: 'pending', remarks: 'Initial consultation' },
    { clientId: createdClients[2]._id, dietitianId: dietitian2._id, date: new Date(Date.now() + 2 * 86400000), status: 'confirmed', remarks: 'Progress review' },
  ]);
  console.log('✅ Appointments created');

  // ─── Create Notifications ─────────────────────────────────────────
  for (const user of createdUsers) {
    await Notification.create({
      userId: user._id,
      title: 'Welcome to Nutri-Assist! 🎉',
      message: 'Your account is set up. Start tracking your nutrition journey today!',
      type: 'success',
    });
  }
  console.log('✅ Notifications created');

  console.log('\n🎊 Seed complete! Demo credentials:');
  console.log('─────────────────────────────────────');
  console.log('👤 Admin:      admin@nutri-assist.com    / Admin@1234');
  console.log('🥗 Dietitian:  priya@nutri-assist.com   / Diet@1234');
  console.log('🥗 Dietitian:  rahul@nutri-assist.com   / Diet@1234');
  console.log('👥 User:       arjun@example.com         / User@1234');
  console.log('👥 User:       sneha@example.com         / User@1234');
  console.log('👥 User:       vikram@example.com        / User@1234');
  console.log('─────────────────────────────────────\n');

  console.log('─────────────────────────────────────\n');

  // Only disconnect and exit if run directly
  if (require.main === module) {
    await mongoose.disconnect();
    process.exit(0);
  }
};

if (require.main === module) {
  connectDB().then(() => {
    seed().catch((err) => {
      console.error('❌ Seed failed:', err);
      process.exit(1);
    });
  });
}

module.exports = seed;
