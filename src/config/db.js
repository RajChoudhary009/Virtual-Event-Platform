const mongoose = require('mongoose');

const DEFAULT_URI = 'mongodb://127.0.0.1:27017/virtual_events';

// Connects to MongoDB. Pass a uri to override MONGO_URI (useful for tests).
async function connectDB(uri = process.env.MONGO_URI || DEFAULT_URI) {
  await mongoose.connect(uri);
  console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
  return mongoose.connection;
}

async function disconnectDB() {
  await mongoose.disconnect();
}

module.exports = { connectDB, disconnectDB };
