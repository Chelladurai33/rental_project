const mongoose = require('mongoose');
const User = require('./models/User');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/rentride';

async function updateDatabase() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB connected');

    // Update all users with role 'user' to be verified
    const result = await User.updateMany(
      { role: 'user', isVerified: false },
      { $set: { isVerified: true } }
    );

    console.log(`✅ Updated ${result.modifiedCount} existing users in the database to be verified.`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error updating database:', error);
    process.exit(1);
  }
}

updateDatabase();
