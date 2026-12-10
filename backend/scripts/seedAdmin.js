require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const User = require('../models/User');

const seedUsers = async () => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/shrix';
  console.log(`Connecting to MongoDB at: ${mongoUri}`);

  try {
    await mongoose.connect(mongoUri);
    console.log('MongoDB Connected successfully.');

    // Clear existing users to avoid duplicates in seeds (optional/safe)
    await User.deleteMany({ email: { $in: ['admin@shrixtechnologies.com', 'manager@shrixtechnologies.com', 'staff@shrixtechnologies.com'] } });

    // 1. Create Admin
    const admin = await User.create({
      name: 'Shrix Admin',
      email: 'admin@shrixtechnologies.com',
      phone: '+919999999999',
      role: 'Admin',
      status: 'Active'
    });
    console.log(`Seeded Admin User: ${admin.name} (Phone: ${admin.phone})`);

    // 2. Create Manager
    const manager = await User.create({
      name: 'Shrix Manager',
      email: 'manager@shrixtechnologies.com',
      phone: '+918888888888',
      role: 'Manager',
      status: 'Active'
    });
    console.log(`Seeded Manager User: ${manager.name} (Phone: ${manager.phone})`);

    // 3. Create Staff
    const staff = await User.create({
      name: 'Shrix Staff',
      email: 'staff@shrixtechnologies.com',
      phone: '+917777777777',
      role: 'Staff',
      status: 'Active'
    });
    console.log(`Seeded Staff User: ${staff.name} (Phone: ${staff.phone})`);

    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedUsers();
