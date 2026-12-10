require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const testToken = async () => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/shrix';
  try {
    await mongoose.connect(mongoUri);
    const user = await User.findOne({ role: 'Admin' });
    if (!user) {
      console.log('No admin user found');
      process.exit(1);
    }
    
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'fallback_secret', {
      expiresIn: '8h',
    });
    
    console.log('Generated Token:', token);
    
    // Test GET request
    const getRes = await fetch('http://localhost:5000/api/admin/users', {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('GET /admin/users status:', getRes.status);
    
    // Test POST request
    const postRes = await fetch('http://localhost:5000/api/admin/users', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}` 
      },
      body: JSON.stringify({
        name: 'Test Staff',
        email: 'teststaff@example.com',
        phone: '1234567890',
        role: 'Staff',
        status: 'Active'
      })
    });
    console.log('POST /admin/users status:', postRes.status);
    const postBody = await postRes.json();
    console.log('POST /admin/users body:', postBody);
    
    process.exit(0);
  } catch (error) {
    console.error('Test failed:', error);
    process.exit(1);
  }
};

testToken();
