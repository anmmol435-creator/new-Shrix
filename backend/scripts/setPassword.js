require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const User = require('../models/User');

const setPassword = async () => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/shrix';
  try {
    await mongoose.connect(mongoUri);
    console.log('MongoDB Connected successfully.');

    const phone = '6284351259';
    let user = await User.findOne({ phone });
    if (user) {
      console.log('User found, setting password to "admin123"...');
      user.password = 'admin123';
      await user.save();
      console.log('Password updated successfully!');
    } else {
      console.log('User not found.');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Failed:', error);
    process.exit(1);
  }
};

setPassword();
