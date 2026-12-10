const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  phone: {
    type: String,
    required: false
  },
  password: {
    type: String,
    required: false
  },
  role: {
    type: String,
    enum: ['Admin', 'Manager', 'Staff'],
    default: 'Staff'
  },
  status: {
    type: String,
    enum: ['Active', 'Suspended'],
    default: 'Active'
  },
  failedLoginAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: {
    type: Date
  },
  baseSalary: {
    type: Number,
    default: 0
  },
  salaryPassword: {
    type: String,
    required: false
  },
  leaveAdjustments: {
    casual: { type: Number, default: 0 },
    sick: { type: Number, default: 0 },
    medical: { type: Number, default: 0 }
  }
}, {
  timestamps: true
});

// Encrypt password before saving (if password is provided)
userSchema.pre('save', async function() {
  if (this.isModified('password') && this.password) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
  if (this.isModified('salaryPassword') && this.salaryPassword) {
    const salt = await bcrypt.genSalt(10);
    this.salaryPassword = await bcrypt.hash(this.salaryPassword, salt);
  }
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function(enteredPassword) {
  if (!this.password) return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

// Match user entered salary password
userSchema.methods.matchSalaryPassword = async function(enteredPassword) {
  if (!this.salaryPassword) return false;
  return await bcrypt.compare(enteredPassword, this.salaryPassword);
};

const User = mongoose.model('User', userSchema);
module.exports = User;

