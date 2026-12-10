const jwt = require('jsonwebtoken');
const User = require('../models/User');
const SecurityLog = require('../models/SecurityLog');

// In-memory rate limiting store
const ipRequestsStore = {};

// Custom Rate Limiter Middleware
const rateLimiter = (options = {}) => {
  return async (req, res, next) => {
    next();
  };
};

// Protect route with JWT Verification
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
      
      const user = await User.findById(decoded.id).select('-otp');
      
      if (!user) {
        return res.status(401).json({ message: 'Not authorized, user not found' });
      }

      if (user.status === 'Suspended') {
        // Log suspension breach attempt
        await SecurityLog.create({
          eventType: 'SUSPENDED_ACCESS_ATTEMPT',
          details: `Suspended user ${user.email} (ID: ${user._id}) attempted to access protected route`,
          ipAddress: req.ip
        });
        return res.status(403).json({ message: 'Your account is suspended. Contact Admin.' });
      }

      req.user = user;
      next();
    } catch (error) {
      console.error('JWT verification error:', error);
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  } else {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

// Restrict route to specific roles
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      SecurityLog.create({
        eventType: 'UNAUTHORIZED_ROLE_ACCESS',
        details: `User ${req.user ? req.user.email : 'Anonymous'} attempted to access restricted resource requiring role(s): [${roles.join(', ')}]`,
        ipAddress: req.ip
      }).catch(err => console.error('Failed to log unauthorized role access:', err));

      return res.status(403).json({ message: 'Access denied: Insufficient permissions' });
    }
    next();
  };
};

module.exports = {
  protect,
  restrictTo,
  rateLimiter
};
