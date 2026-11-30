const mongoose = require('mongoose');

async function connectDB() {
  const mongoUri = process.env.MONGO_URI || process.env.MONGO_URL;
  if (!mongoUri) {
    throw new Error('Missing MongoDB connection string. Set MONGO_URI or MONGO_URL in the service variables.');
  }
  await mongoose.connect(mongoUri);
  console.log('MongoDB connected');
}
module.exports = connectDB;
