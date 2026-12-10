const express = require('express');
const Student = require('../models/Student');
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

// @desc    Get all students
// @route   GET /api/students
// @access  Admin, Manager, Staff
router.get('/', restrictTo('Admin', 'Manager', 'Staff'), async (req, res) => {
  try {
    const { batchNumber, status } = req.query;
    let query = {};
    if (batchNumber) query.batchNumber = batchNumber;
    if (status) query.status = status;

    const students = await Student.find(query).sort({ createdAt: -1 });
    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching students' });
  }
});

// @desc    Get unique batches
// @route   GET /api/students/batches
// @access  Admin, Manager, Staff
router.get('/batches', restrictTo('Admin', 'Manager', 'Staff'), async (req, res) => {
  try {
    const batches = await Student.distinct('batchNumber');
    res.status(200).json(batches.sort());
  } catch (error) {
    res.status(500).json({ message: 'Error fetching batches' });
  }
});

// @desc    Add a new student
// @route   POST /api/students
// @access  Admin, Manager, Staff
router.post('/', restrictTo('Admin', 'Manager', 'Staff'), async (req, res) => {
  try {
    const { name, email, phone, course, courseDuration, startDate, endDate, batchNumber, status } = req.body;
    
    if (!name || !phone || !course || !courseDuration || !batchNumber) {
      return res.status(400).json({ message: 'Name, phone, course, course duration, and batch number are required.' });
    }

    const student = await Student.create({ name, email, phone, course, courseDuration, startDate, endDate, batchNumber, status });
    await logAudit(req, 'STUDENT_CREATE', `Enrolled student: ${name} in ${course}`);

    res.status(201).json(student);
  } catch (error) {
    res.status(500).json({ message: 'Error creating student' });
  }
});

// @desc    Update a student
// @route   PUT /api/students/:id
// @access  Admin, Manager, Staff
router.put('/:id', restrictTo('Admin', 'Manager', 'Staff'), async (req, res) => {
  try {
    const { name, email, phone, course, courseDuration, startDate, endDate, batchNumber, status } = req.body;
    const student = await Student.findById(req.params.id);
    
    if (!student) return res.status(404).json({ message: 'Student not found' });

    student.name = name || student.name;
    student.email = email !== undefined ? email : student.email;
    student.phone = phone || student.phone;
    student.course = course || student.course;
    student.courseDuration = courseDuration || student.courseDuration;
    student.startDate = startDate !== undefined ? startDate : student.startDate;
    student.endDate = endDate !== undefined ? endDate : student.endDate;
    student.batchNumber = batchNumber || student.batchNumber;
    student.status = status || student.status;

    const updatedStudent = await student.save();
    await logAudit(req, 'STUDENT_UPDATE', `Updated student details for: ${student.name}`);

    res.status(200).json(updatedStudent);
  } catch (error) {
    res.status(500).json({ message: 'Error updating student' });
  }
});

// @desc    Delete a student
// @route   DELETE /api/students/:id
// @access  Admin, Manager
router.delete('/:id', restrictTo('Admin', 'Manager'), async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    await Student.findByIdAndDelete(req.params.id);
    await logAudit(req, 'STUDENT_DELETE', `Deleted student: ${student.name}`);

    res.status(200).json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting student' });
  }
});

module.exports = router;
