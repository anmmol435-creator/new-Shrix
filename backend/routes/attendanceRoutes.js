const express = require('express');
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

const logAudit = async (req, action, details) => {
  try {
    await AuditLog.create({
      action,
      performedBy: req.user._id,
      details,
      ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress || req.ip,
      userAgent: req.headers['user-agent']
    });
  } catch (err) {
    console.error('Audit logging failed:', err);
  }
};

// @desc    Get student attendance for a specific date and batch
// @route   GET /api/attendance/students
// @access  Admin, Manager, Staff
router.get('/students', restrictTo('Admin', 'Manager', 'Staff'), async (req, res) => {
  try {
    const { date, batchNumber } = req.query;
    if (!date) return res.status(400).json({ message: 'Date is required.' });

    // Find all active students in the batch
    let studentQuery = { status: 'Active' };
    if (batchNumber) studentQuery.batchNumber = batchNumber;
    const students = await Student.find(studentQuery).sort({ name: 1 });

    // Find attendance records for these students on the given date
    const studentIds = students.map(s => s._id);
    const attendanceRecords = await Attendance.find({
      targetType: 'Student',
      targetId: { $in: studentIds },
      date: date
    });

    // Combine data
    const combinedData = students.map(student => {
      const record = attendanceRecords.find(a => a.targetId.toString() === student._id.toString());
      return {
        _id: student._id,
        name: student.name,
        course: student.course,
        batchNumber: student.batchNumber,
        status: record ? record.status : 'Not Marked',
        attendanceId: record ? record._id : null
      };
    });

    res.status(200).json(combinedData);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching student attendance' });
  }
});

// @desc    Get staff attendance for a specific date
// @route   GET /api/attendance/staff
// @access  Admin, Manager
router.get('/staff', restrictTo('Admin', 'Manager'), async (req, res) => {
  try {
    const { date } = req.query;
    if (!date) return res.status(400).json({ message: 'Date is required.' });

    // Fetch all active staff and managers (excluding the person making the request to prevent self-marking if desired, but let's include everyone)
    // Actually, maybe Admins can see everyone, Managers can see Staff.
    const roleQuery = req.user.role === 'Admin' 
      ? { role: { $in: ['Manager', 'Staff'] }, status: 'Active' }
      : { role: 'Staff', status: 'Active' };

    const staffMembers = await User.find(roleQuery).sort({ name: 1 });

    const staffIds = staffMembers.map(s => s._id);
    const attendanceRecords = await Attendance.find({
      targetType: 'User',
      targetId: { $in: staffIds },
      date: date
    });

    const combinedData = staffMembers.map(staff => {
      const record = attendanceRecords.find(a => a.targetId.toString() === staff._id.toString());
      return {
        _id: staff._id,
        name: staff.name,
        role: staff.role,
        email: staff.email,
        status: record ? record.status : 'Not Marked',
        attendanceId: record ? record._id : null
      };
    });

    res.status(200).json(combinedData);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching staff attendance' });
  }
});

// @desc    Mark attendance (bulk)
// @route   POST /api/attendance/mark
// @access  Admin, Manager, Staff (Staff can only mark students)
router.post('/mark', restrictTo('Admin', 'Manager', 'Staff'), async (req, res) => {
  try {
    const { targetType, date, records } = req.body;
    // records: [{ targetId, status }]

    if (!targetType || !date || !records || !Array.isArray(records)) {
      return res.status(400).json({ message: 'Invalid payload.' });
    }

    if (targetType === 'User' && req.user.role === 'Staff') {
      return res.status(403).json({ message: 'Staff cannot mark staff attendance.' });
    }

    // Build a name lookup map: targetId -> name
    const targetIds = records.map(r => r.targetId);
    let nameLookup = {};

    if (targetType === 'Student') {
      const students = await Student.find({ _id: { $in: targetIds } }).select('_id name');
      students.forEach(s => { nameLookup[s._id.toString()] = s.name; });
    } else {
      const users = await User.find({ _id: { $in: targetIds } }).select('_id name role');
      users.forEach(u => { nameLookup[u._id.toString()] = `${u.name} (${u.role})`; });
    }

    // Who is marking (admin/manager/staff)
    const markedByName = `${req.user.name} (${req.user.role})`;

    // Process each record (upsert)
    const operations = records.map(record => ({
      updateOne: {
        filter: { targetType, targetId: record.targetId, date },
        update: { 
          $set: { 
            status: record.status, 
            markedBy: req.user._id,
            markedByName,
            targetName: nameLookup[record.targetId.toString()] || 'Unknown'
          } 
        },
        upsert: true
      }
    }));

    if (operations.length > 0) {
      await Attendance.bulkWrite(operations);
      await logAudit(req, 'ATTENDANCE_MARKED', `Marked ${operations.length} ${targetType} attendance records for ${date}`);
    }

    res.status(200).json({ message: 'Attendance saved successfully.' });
  } catch (error) {
    console.error('Attendance mark error:', error);
    res.status(500).json({ message: 'Error saving attendance' });
  }
});


module.exports = router;
