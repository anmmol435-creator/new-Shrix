const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  targetId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    // Can reference either Student or User
    refPath: 'targetType'
  },
  targetName: {
    type: String,
    default: '' // Human-readable name of the person whose attendance is being marked
  },
  targetType: {
    type: String,
    required: true,
    enum: ['Student', 'User']
  },
  date: {
    type: String, // Stored as YYYY-MM-DD string for easy querying without timezone issues
    required: true
  },
  status: {
    type: String,
    enum: ['Present', 'Absent', 'Late', 'Leave', 'Half-day'],
    required: true
  },
  markedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  markedByName: {
    type: String,
    default: '' // Human-readable name + role of admin/manager/staff who marked
  }
}, {
  timestamps: true
});

// Ensure a person can only have one attendance record per day
attendanceSchema.index({ targetId: 1, date: 1 }, { unique: true });

const Attendance = mongoose.model('Attendance', attendanceSchema);
module.exports = Attendance;
