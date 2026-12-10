const express = require('express');
const LeaveRequest = require('../models/LeaveRequest');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect);

// Helper function to get start and end of current year/month
const getDates = () => {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const endOfYear = new Date(now.getFullYear(), 11, 31, 23, 59, 59);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
  const currentMonthNum = now.getMonth() + 1; // 1 to 12
  return { startOfYear, endOfYear, startOfMonth, endOfMonth, currentMonthNum };
};

// Calculate leave balances
const calculateBalances = async (userId) => {
  const { startOfYear, endOfYear, startOfMonth, endOfMonth, currentMonthNum } = getDates();

  const user = await User.findById(userId);
  const adjustments = user?.leaveAdjustments || { casual: 0, sick: 0, medical: 0 };

  // Get all approved requests for this year
  const requests = await LeaveRequest.find({
    user: userId,
    status: 'Approved',
    startDate: { $gte: startOfYear, $lte: endOfYear }
  });

  let regularCasualTaken = 0;
  let medicalTaken = 0;
  let compWorkDone = 0;
  let sickTakenThisMonth = 0;
  let totalDeductionsThisMonth = 0;
  
  // New leave types
  let earnedTaken = 0;
  let maternityTaken = 0;
  let bereavementTaken = 0;
  let leaveWithoutLedgerTaken = 0;

  requests.forEach(req => {
    // Calculate days for the request
    const days = Math.ceil((new Date(req.endDate) - new Date(req.startDate)) / (1000 * 60 * 60 * 24)) + 1;

    const inCurrentMonth = new Date(req.startDate) >= startOfMonth && new Date(req.startDate) <= endOfMonth;

    if (req.type === 'Casual' && !req.isExtraLeave) {
      regularCasualTaken += days;
    } else if (req.type === 'Medical') {
      medicalTaken += days;
    } else if (req.type === 'CompensationWork') {
      compWorkDone += days;
    } else if (req.type === 'Sick') {
      // Check if sick leave is in current month
      if (inCurrentMonth) {
        sickTakenThisMonth += days;
      }
    } else if (req.type === 'Earned') {
      earnedTaken += days;
    } else if (req.type === 'Maternity') {
      maternityTaken += days;
    } else if (req.type === 'Bereavement') {
      bereavementTaken += days;
    } else if (req.type === 'LeaveWithoutLedger') {
      leaveWithoutLedgerTaken += days;
    }

    if (inCurrentMonth && req.isExtraLeave && req.salaryDeductedAmount) {
      totalDeductionsThisMonth += req.salaryDeductedAmount;
    } else if (inCurrentMonth && req.type === 'CompensationWork' && !req.salaryDeductedAmount) {
      // Fallback for existing compensation work requests
      totalDeductionsThisMonth -= days * ((user.baseSalary || 0) / 30);
    }
  });

  // Manual Casual Leave Deduction Logic (1 free per month)
  const manualCasualTaken = adjustments.casual || 0;
  let manualCasualDeduction = 0;
  if (manualCasualTaken > 1) {
    const extraDays = manualCasualTaken - 1;
    manualCasualDeduction = extraDays * ((user.baseSalary || 0) / 30);
  }
  totalDeductionsThisMonth += manualCasualDeduction;

  const casualEarned = 1; 
  // Deduct manual casual leaves taken from the balance
  const casualBalance = casualEarned + compWorkDone - regularCasualTaken - manualCasualTaken;
  
  let sickBalance = 1 - sickTakenThisMonth + (adjustments.sick || 0);
  if (sickBalance > 1) sickBalance = 1;
  if (sickBalance < 0) sickBalance = 0;
  
  const medicalBalance = 15 - medicalTaken + (adjustments.medical || 0);

  return {
    casualBalance, // Allow negative balances (e.g. -1, -2)
    sickBalance,
    medicalBalance: medicalBalance > 0 ? medicalBalance : 0,
    totalCasualEarned: casualEarned,
    compWorkDone,
    regularCasualTaken,
    totalDeductionsThisMonth,
    earnedTaken,
    maternityTaken,
    bereavementTaken,
    leaveWithoutLedgerTaken
  };
};

// @desc    Get current user balances
// @route   GET /api/leaves/my-balance
router.get('/my-balance', async (req, res) => {
  try {
    const balances = await calculateBalances(req.user._id);
    
    // Also fetch their requests
    const myRequests = await LeaveRequest.find({ user: req.user._id }).sort({ createdAt: -1 });

    res.json({ balances, requests: myRequests, baseSalary: req.user.baseSalary });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @desc    Submit a leave request
// @route   POST /api/leaves/request
router.post('/request', async (req, res) => {
  try {
    const { type, startDate, endDate, reason } = req.body;
    
    if (!type || !startDate || !endDate || !reason) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const daysRequested = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    if (daysRequested <= 0) {
      return res.status(400).json({ message: 'Invalid dates.' });
    }

    const balances = await calculateBalances(req.user._id);
    let isExtraLeave = false;
    let salaryDeductedAmount = 0;

    if (type === 'Sick') {
      if (daysRequested > balances.sickBalance) {
        return res.status(400).json({ message: `You only have ${balances.sickBalance} sick leave(s) available this month.` });
      }
    } else if (type === 'Medical') {
      if (daysRequested > balances.medicalBalance) {
        return res.status(400).json({ message: `You only have ${balances.medicalBalance} medical leave(s) available this year.` });
      }
    } else if (type === 'Casual') {
      if (daysRequested > balances.casualBalance) {
        isExtraLeave = true;
        const extraDays = daysRequested - balances.casualBalance;
        // Calculate deduction: baseSalary / 30 per day
        const user = await User.findById(req.user._id);
        const perDay = (user.baseSalary || 0) / 30;
        salaryDeductedAmount = extraDays * perDay;
      }
    } else if (type === 'CompensationWork') {
      // It's a request to work extra
      // No extra checks needed, just pending manager approval
      isExtraLeave = true;
      const user = await User.findById(req.user._id);
      const perDay = (user.baseSalary || 0) / 30;
      salaryDeductedAmount = -(daysRequested * perDay);
    } else if (type === 'Earned' || type === 'Maternity' || type === 'Bereavement') {
      // These leaves are allowed without strict limits for now
      // They just get tracked
    } else if (type === 'LeaveWithoutLedger') {
      isExtraLeave = true;
      const user = await User.findById(req.user._id);
      const perDay = (user.baseSalary || 0) / 30;
      salaryDeductedAmount = daysRequested * perDay; // deduction for Leave Without Ledger (LWP)
    } else {
      return res.status(400).json({ message: 'Invalid leave type.' });
    }

    const request = await LeaveRequest.create({
      user: req.user._id,
      type,
      startDate,
      endDate,
      reason,
      isExtraLeave,
      salaryDeductedAmount
    });

    const message = `${req.user.name} has submitted a new ${type === 'CompensationWork' ? 'Compensation Work' : type + ' Leave'} request.`;
    const createdNotification = await Notification.create({ isAdminOnly: true, message, type: 'LeaveRequest' });
    
    const io = req.app.get('io');
    if (io) {
      io.to('admin_room').emit('new_notification', {
        _id: createdNotification._id,
        message,
        type: 'LeaveRequest',
        isRead: false,
        createdAt: createdNotification.createdAt
      });
    }

    res.status(201).json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @desc    Get all leave requests (for managers/admins)
// @route   GET /api/leaves/all
router.get('/all', restrictTo('Admin', 'Manager'), async (req, res) => {
  try {
    const requests = await LeaveRequest.find().populate('user', 'name email role baseSalary').sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @desc    Approve/Reject a request
// @route   PUT /api/leaves/:id/approve
router.put('/:id/approve', restrictTo('Admin', 'Manager'), async (req, res) => {
  try {
    const { status } = req.body; // 'Approved' or 'Rejected'
    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const request = await LeaveRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    request.status = status;
    request.approvedBy = req.user._id;
    await request.save();

    const user = await User.findById(request.user);
    const message = `Your ${request.type === 'CompensationWork' ? 'Compensation Work' : request.type + ' Leave'} request has been ${status.toLowerCase()}.`;
    const createdNotification = await Notification.create({ recipient: user._id, message, type: 'LeaveStatus' });

    const io = req.app.get('io');
    if (io) {
      io.to(user._id.toString()).emit('new_notification', {
        _id: createdNotification._id,
        message,
        type: 'LeaveStatus',
        isRead: false,
        createdAt: createdNotification.createdAt
      });
    }

    res.json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @desc    Get all staff balances (Admin and Manager)
// @route   GET /api/leaves/staff-balances
router.get('/staff-balances', restrictTo('Admin', 'Manager'), async (req, res) => {
  try {
    const users = await User.find().select('-password -otp -otpExpires').sort({ name: 1 });
    const staffData = [];
    
    for (const u of users) {
      const balances = await calculateBalances(u._id);
      staffData.push({
        _id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        status: u.status,
        baseSalary: u.baseSalary,
        leaveAdjustments: u.leaveAdjustments || { casual: 0, sick: 0, medical: 0 },
        balances
      });
    }
    
    res.json(staffData);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
