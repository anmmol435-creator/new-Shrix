require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const User = require('../models/User');

const addUser = async () => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/shrix';
  try {
    await mongoose.connect(mongoUri);
    console.log('MongoDB Connected successfully.');

    const phone = '6284351259';

    // check if exists
    let user = await User.findOne({ phone });
    if (user) {
      console.log('User already exists, updating role to Admin...');
      user.role = 'Admin';
      await user.save();
    } else {
      user = await User.create({
        name: 'My Admin',
        email: 'myadmin@shrixtechnologies.com',
        phone: phone,
        role: 'Admin',
        status: 'Active'
      });
      console.log('Added new admin user successfully!');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Failed:', error);
    process.exit(1);
  }
};

addUser();
