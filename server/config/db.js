const mongoose = require('mongoose');

const connectDB = async () => {
  const maxRetries = 5;
  let attempt = 0;

  while (attempt < maxRetries) {
    try {
      if (process.env.MONGO_URI === 'memory') {
        console.log('📦 Starting in-memory MongoDB server...');
        const { MongoMemoryServer } = require('mongodb-memory-server');
        const mongoServer = await MongoMemoryServer.create();
        const mongoUri = mongoServer.getUri();
        const conn = await mongoose.connect(mongoUri);
        console.log(`✅ Memory MongoDB Connected: ${conn.connection.host}`);
        const seed = require('../utils/seed');
        await seed();
        return;
      }

      const conn = await mongoose.connect(process.env.MONGO_URI);
      console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
      return;
    } catch (error) {
      attempt++;
      console.error(`❌ MongoDB connection attempt ${attempt} failed: ${error.message}`);
      if (attempt < maxRetries) {
        console.log(`⏳ Retrying in 5 seconds...`);
        await new Promise((resolve) => setTimeout(resolve, 5000));
      } else {
        console.log(`⚠️ Falling back to in-memory database...`);
        try {
          const { MongoMemoryServer } = require('mongodb-memory-server');
          const mongoServer = await MongoMemoryServer.create();
          const mongoUri = mongoServer.getUri();
          const conn = await mongoose.connect(mongoUri);
          console.log(`✅ Memory MongoDB Connected as fallback: ${conn.connection.host}`);
          return;
        } catch (memErr) {
          console.error('💥 All MongoDB connection attempts failed. Exiting...');
          process.exit(1);
        }
      }
    }
  }
};

module.exports = connectDB;
