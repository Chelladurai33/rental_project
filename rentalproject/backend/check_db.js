const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');

const checkUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/rentride');
    console.log('Connected to DB');
    const users = await User.find().sort({ createdAt: -1 }).limit(5);
    users.forEach(u => {
      console.log(`Email: ${u.email}, Role: ${u.role}, isVerified: ${u.isVerified}`);
    });
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

checkUsers();
