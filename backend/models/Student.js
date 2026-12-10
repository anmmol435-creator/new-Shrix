const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: false
  },
  phone: {
    type: String,
    required: true
  },
  course: {
    type: String,
    required: true
  },
  courseDuration: {
    type: String,
    enum: ['6 weeks', '6 months'],
    default: '6 months'
  },
  startDate: {
    type: Date,
    required: false
  },
  endDate: {
    type: Date,
    required: false
  },
  batchNumber: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['Active', 'Graduated', 'Dropout'],
    default: 'Active'
  },
  enrolledDate: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

const Student = mongoose.model('Student', studentSchema);
module.exports = Student;
