const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const SecurityLog = require('../models/SecurityLog');
const { rateLimiter, protect } = require('../middleware/authMiddleware');

const router = express.Router();

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret', {
    expiresIn: '8h', // 8-hour shift token expiration
  });
};

const verifyRecaptcha = async (token) => {
  const secretKey = process.env.RECAPTCHA_SECRET_KEY;
  if (!secretKey) {
    console.warn('RECAPTCHA_SECRET_KEY is missing. Skipping reCAPTCHA validation.');
    return true; 
  }
  try {
    const response = await fetch(`https://www.google.com/recaptcha/api/siteverify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        secret: secretKey,
        response: token
      }).toString()
    });
    const data = await response.json();
    return data.success;
  } catch (error) {
    console.error('reCAPTCHA verification error:', error);
    return false;
  }
};

// @desc    Admin Email/Password Login
// @route   POST /api/auth/login
// @access  Public (Rate limited)
router.post('/login', rateLimiter({ max: 5, windowMs: 5 * 60 * 1000 }), async (req, res) => {
  try {
    const { identifier, password, recaptchaToken } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({ message: 'Email/Username and password are required' });
    }

    if (!recaptchaToken) {
      return res.status(400).json({ message: 'Please complete the CAPTCHA verification' });
    }

    const isValidCaptcha = await verifyRecaptcha(recaptchaToken);
    if (!isValidCaptcha) {
      return res.status(400).json({ message: 'CAPTCHA validation failed' });
    }

    // Find user by email or username (name)
    const user = await User.findOne({ 
      $or: [ { email: identifier.toLowerCase() }, { name: identifier } ]
    });

    if (!user) {
      await SecurityLog.create({
        eventType: 'LOGIN_UNKNOWN_USER',
        details: `Login attempt with unknown identifier: ${identifier}`,
        ipAddress: req.ip
      });
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (user.status === 'Suspended') {
      return res.status(403).json({ message: 'Your account is suspended. Contact Admin.' });
    }

    // Check account lockout
    if (user.lockUntil && user.lockUntil > Date.now()) {
      const remainingMinutes = Math.ceil((user.lockUntil - Date.now()) / 60000);
      return res.status(423).json({ 
        message: `Account is temporarily locked due to multiple failed login attempts. Please try again in ${remainingMinutes} minutes.` 
      });
    }

    // Check password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
      
      if (user.failedLoginAttempts >= 11) {
        user.lockUntil = new Date(Date.now() + 15 * 60 * 1000); // Lock for 15 minutes
        await SecurityLog.create({
          eventType: 'ACCOUNT_LOCKED',
          details: `Account locked for ${user.email} after 11 failed attempts`,
          ipAddress: req.ip
        });
      } else {
        await SecurityLog.create({
          eventType: 'LOGIN_FAILED_PASSWORD',
          details: `Failed login attempt for ${user.email} (Attempt ${user.failedLoginAttempts})`,
          ipAddress: req.ip
        });
      }
      
      await user.save();
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Success! Reset lockout counters
    if (user.failedLoginAttempts > 0 || user.lockUntil) {
      user.failedLoginAttempts = 0;
      user.lockUntil = undefined;
      await user.save();
    }

    const token = generateToken(user._id);

    await AuditLog.create({
      action: 'LOGIN_SUCCESS',
      performedBy: user._id,
      details: `User successfully logged in via Email/Password`,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      token
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login.' });
  }
});

// @desc    Verify User Password (for unlocking sensitive data)
// @route   POST /api/auth/verify-password
// @access  Private
router.post('/verify-password', protect, async (req, res) => {
  try {
    const { password } = req.body;
    if (!password) {
      return res.status(400).json({ message: 'Password is required' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check custom salary password first, if not set, fallback to main password
    let isMatch = false;
    if (user.salaryPassword) {
      isMatch = await user.matchSalaryPassword(password);
    } else {
      isMatch = await user.matchPassword(password);
    }

    if (!isMatch) {
      return res.status(401).json({ message: 'Incorrect password' });
    }

    res.status(200).json({ success: true, message: 'Password verified' });
  } catch (error) {
    console.error('Verify password error:', error);
    res.status(500).json({ message: 'Server error during password verification.' });
  }
});

// @desc    Update Custom Salary Password (for Staff)
// @route   POST /api/auth/update-salary-password
// @access  Private
router.post('/update-salary-password', protect, async (req, res) => {
  try {
    const { newSalaryPassword } = req.body;
    if (!newSalaryPassword) {
      return res.status(400).json({ message: 'New salary password is required' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.salaryPassword = newSalaryPassword;
    await user.save();

    res.status(200).json({ success: true, message: 'Salary unlock password updated successfully' });
  } catch (error) {
    console.error('Update salary password error:', error);
    res.status(500).json({ message: 'Server error updating password.' });
  }
});

// @desc    Admin Secure Signup
// @route   POST /api/auth/register
// @access  Public (Requires Secret Key)
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, registrationKey } = req.body;

    // Validate registration key
    const expectedKey = process.env.ADMIN_REGISTRATION_KEY || 'shrix_setup_2026';
    if (registrationKey !== expectedKey) {
      await SecurityLog.create({
        eventType: 'UNAUTHORIZED_SIGNUP_ATTEMPT',
        details: `Attempt to register with invalid key: ${email}`,
        ipAddress: req.ip
      });
      return res.status(403).json({ message: 'Invalid registration key.' });
    }

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    // Check if user already exists
    const userExists = await User.findOne({ $or: [{ email }, { phone }] });
    if (userExists) {
      return res.status(400).json({ message: 'User with this email or phone already exists.' });
    }

    // Create user. The User model handles password hashing via the 'pre' save hook.
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      phone,
      password,
      role: 'Admin', // Defaulting to Admin for this secure setup route
      status: 'Active'
    });

    await AuditLog.create({
      action: 'ADMIN_ACCOUNT_CREATED',
      performedBy: user._id,
      details: `New Admin account created: ${user.email}`,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    res.status(201).json({
      success: true,
      message: 'Admin account created successfully! You can now log in.'
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration.' });
  }
});

// @desc    Staff & Manager Open Signup (Sets status to Suspended by default)
// @route   POST /api/auth/register-team
// @access  Public
router.post('/register-team', async (req, res) => {
  try {
    const { name, email, phone, password, requestedRole } = req.body;
    const trimmedName = name?.trim();
    const normalizedEmail = email?.trim().toLowerCase();
    const trimmedPhone = phone?.trim();

    if (!trimmedName || !normalizedEmail || !password || !requestedRole) {
      return res.status(400).json({ message: 'Name, email, password, and role are required.' });
    }

    // Validate role
    if (!['Manager', 'Staff'].includes(requestedRole)) {
      return res.status(400).json({ message: 'Invalid role requested.' });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      return res.status(400).json({ message: 'User with this email already exists.' });
    }

    if (trimmedPhone) {
      const phoneExists = await User.findOne({ phone: trimmedPhone });
      if (phoneExists) {
        return res.status(400).json({ message: 'User with this phone number already exists.' });
      }
    }

    // Create user with Active status (no secret key required)
    const userPayload = {
      name: trimmedName,
      email: normalizedEmail,
      password,
      role: requestedRole,
      status: 'Active'
    };
    if (trimmedPhone) userPayload.phone = trimmedPhone;

    const user = await User.create(userPayload);

    await AuditLog.create({
      action: 'TEAM_ACCOUNT_REGISTERED',
      performedBy: user._id,
      details: `New ${requestedRole} account registered: ${user.email}`,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    res.status(201).json({
      success: true,
      message: `${requestedRole} account created successfully! Redirecting to login...`
    });

  } catch (error) {
    console.error('Team registration error:', error);
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0] || 'field';
      return res.status(400).json({ message: `Duplicate ${field} already exists.` });
    }
    res.status(500).json({ message: 'Server error during registration.' });
  }
});

module.exports = router;
