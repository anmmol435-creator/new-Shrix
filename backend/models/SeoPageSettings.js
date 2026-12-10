const mongoose = require('mongoose');

const seoPageSettingsSchema = new mongoose.Schema({
  pagePath: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  keywords: {
    type: [String],
    default: []
  }
}, {
  timestamps: true
});

const SeoPageSettings = mongoose.model('SeoPageSettings', seoPageSettingsSchema);
module.exports = SeoPageSettings;
