const express = require('express');
const ContactSubmission = require('../models/ContactSubmission');
const router = express.Router();

// @desc    Submit a contact/enrollment form
// @route   POST /api/public/contact
// @access  Public
router.post('/contact', async (req, res) => {
  try {
    const { name, email, contactNumber, course, duration, message, recaptchaToken } = req.body;

    if (!name || !email || !contactNumber || !course || !duration) {
      return res.status(400).json({ message: 'Please provide all required fields.' });
    }

    // Optional: Verify reCAPTCHA if provided
    if (recaptchaToken) {
      const secretKey = process.env.RECAPTCHA_SECRET_KEY || '6LeIxAcTAAAAAGG-vFI1TnRWxMZNFuojJ4WifJWe';
      const verifyUrl = `https://www.google.com/recaptcha/api/siteverify?secret=${secretKey}&response=${recaptchaToken}`;
      try {
        const recaptchaRes = await fetch(verifyUrl, { method: 'POST' });
        const recaptchaData = await recaptchaRes.json();
        if (!recaptchaData.success) {
          return res.status(400).json({ message: 'reCAPTCHA verification failed.' });
        }
      } catch (err) {
        console.error('reCAPTCHA validation failed:', err);
      }
    }

    // Create the lead in MongoDB
    const lead = await ContactSubmission.create({
      name,
      email,
      contactNumber,
      course,
      duration,
      message: message || `Enrolled in ${course}`,
      status: 'New'
    });

    res.status(201).json({
      success: true,
      message: 'Your inquiry has been successfully received. We will get in touch shortly.',
      leadId: lead._id
    });
  } catch (error) {
    console.error('Lead submission error:', error);
    res.status(500).json({ message: 'Server error while submitting form. Please try again.' });
  }
});

module.exports = router;
