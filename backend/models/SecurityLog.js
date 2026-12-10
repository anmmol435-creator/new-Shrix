const mongoose = require('mongoose');

const securityLogSchema = new mongoose.Schema({
  eventType: {
    type: String,
    required: true,
    trim: true
  },
  details: {
    type: String,
    required: true
  },
  ipAddress: {
    type: String,
    trim: true
  }
}, {
  timestamps: { createdAt: true, updatedAt: false }
});

const SecurityLog = mongoose.model('SecurityLog', securityLogSchema);
module.exports = SecurityLog;
