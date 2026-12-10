const express = require('express');
const User = require('../models/User');
const Blog = require('../models/Blog');
const ContactSubmission = require('../models/ContactSubmission');
const Service = require('../models/Service');
const SeoPageSettings = require('../models/SeoPageSettings');
const AuditLog = require('../models/AuditLog');
const SecurityLog = require('../models/SecurityLog');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

// Apply protect middleware to all routes in this file
router.use(protect);

// Helper to log audit actions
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

// ==========================================
// 1. DASHBOARD ANALYTICS & STATS
// ==========================================
router.get('/dashboard-stats', restrictTo('Admin', 'Manager', 'Staff'), async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalBlogs = await Blog.countDocuments();
    const totalLeads = await ContactSubmission.countDocuments({ isDeleted: false });
    const totalSecurityLogs = await SecurityLog.countDocuments();

    // Lead status counts
    const newLeads = await ContactSubmission.countDocuments({ status: 'New', isDeleted: false });
    const inProgressLeads = await ContactSubmission.countDocuments({ status: 'In-Progress', isDeleted: false });
    const resolvedLeads = await ContactSubmission.countDocuments({ status: 'Resolved', isDeleted: false });

    // Recent activities (Audit logs)
    const recentLogs = await AuditLog.find()
      .populate('performedBy', 'name email role')
      .sort({ createdAt: -1 })
      .limit(10);

    // Dynamic Chart Data: Lead submissions per course
    const courseStats = await ContactSubmission.aggregate([
      { $match: { isDeleted: false } },
      { $group: { _id: '$course', count: { $sum: 1 } } }
    ]);

    res.status(200).json({
      stats: {
        totalUsers,
        totalBlogs,
        totalLeads,
        totalSecurityLogs,
        leadsStatus: {
          new: newLeads,
          inProgress: inProgressLeads,
          resolved: resolvedLeads
        }
      },
      recentLogs,
      courseChartData: courseStats.map(item => ({ name: item._id || 'General', count: item.count }))
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error retrieving dashboard stats' });
  }
});

// ==========================================
// 2. USER MANAGEMENT (Admin & Manager)
// ==========================================
const MANAGER_ALLOWED_ROLES = ['Staff', 'Manager'];

router.get('/users', restrictTo('Admin', 'Manager'), async (req, res) => {
  try {
    const users = await User.find().select('-password -salaryPassword -otp -otpExpires').sort({ createdAt: -1 });
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users' });
  }
});

router.post('/users', restrictTo('Admin', 'Manager'), async (req, res) => {
  try {
    const { name, email, phone, password, salaryPassword, role, status } = req.body;
    const trimmedName = name?.trim();
    const normalizedEmail = email?.trim().toLowerCase();
    const trimmedPhone = phone?.trim();
    const targetRole = role || 'Staff';

    if (!trimmedName || !normalizedEmail || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    if (req.user.role === 'Manager' && !MANAGER_ALLOWED_ROLES.includes(targetRole)) {
      return res.status(403).json({ message: 'Managers can only register Staff or Manager accounts.' });
    }

    const emailExists = await User.findOne({ email: normalizedEmail });
    if (emailExists) return res.status(400).json({ message: 'Email already registered.' });

    if (trimmedPhone) {
      const phoneExists = await User.findOne({ phone: trimmedPhone });
      if (phoneExists) return res.status(400).json({ message: 'Phone number already registered.' });
    }

    const userPayload = { name: trimmedName, email: normalizedEmail, password, role: targetRole, status };
    if (trimmedPhone) userPayload.phone = trimmedPhone;
    if (salaryPassword) userPayload.salaryPassword = salaryPassword;

    const user = await User.create(userPayload);
    await logAudit(req, 'USER_CREATE', `Created user ${normalizedEmail} with role ${targetRole}`);

    res.status(201).json(user);
  } catch (error) {
    console.error('Error creating user:', error);
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0] || 'field';
      return res.status(400).json({ message: `Duplicate ${field} already exists.` });
    }
    res.status(500).json({ message: 'Error creating user' });
  }
});

router.put('/users/:id', restrictTo('Admin', 'Manager'), async (req, res) => {
  try {
    const { name, email, phone, password, salaryPassword, role, status, baseSalary, leaveAdjustments } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Prevent self-suspension or Admin self-demotion
    if (user._id.toString() === req.user._id.toString()) {
      if (status === 'Suspended') {
        return res.status(400).json({ message: 'You cannot suspend your own account.' });
      }
      if (req.user.role === 'Admin' && role && role !== 'Admin') {
        return res.status(400).json({ message: 'You cannot demote your own Admin account.' });
      }
    }

    // Prevent Manager from modifying an Admin or assigning the Admin role
    if (req.user.role === 'Manager') {
      if (user.role === 'Admin') {
        return res.status(403).json({ message: 'Managers cannot modify Admin accounts.' });
      }
      if (role && !MANAGER_ALLOWED_ROLES.includes(role)) {
        return res.status(403).json({ message: 'Managers can only assign Staff or Manager roles.' });
      }
    }

    const normalizedEmail = email?.trim().toLowerCase();
    if (normalizedEmail && normalizedEmail !== user.email) {
      const emailExists = await User.findOne({ email: normalizedEmail, _id: { $ne: user._id } });
      if (emailExists) return res.status(400).json({ message: 'Email already registered to another user.' });
      user.email = normalizedEmail;
    }

    if (phone !== undefined) {
      const trimmedPhone = phone.trim();
      if (trimmedPhone) {
        const phoneExists = await User.findOne({ phone: trimmedPhone, _id: { $ne: user._id } });
        if (phoneExists) return res.status(400).json({ message: 'Phone number already registered to another user.' });
        user.phone = trimmedPhone;
      } else {
        user.phone = undefined;
      }
    }

    if (name?.trim()) user.name = name.trim();
    if (role) user.role = role;
    if (status) user.status = status;
    if (baseSalary !== undefined) user.baseSalary = baseSalary;
    if (leaveAdjustments) {
      user.leaveAdjustments = {
        casual: leaveAdjustments.casual !== undefined ? Number(leaveAdjustments.casual) : (user.leaveAdjustments?.casual || 0),
        sick: leaveAdjustments.sick !== undefined ? Number(leaveAdjustments.sick) : (user.leaveAdjustments?.sick || 0),
        medical: leaveAdjustments.medical !== undefined ? Number(leaveAdjustments.medical) : (user.leaveAdjustments?.medical || 0)
      };
    }
    if (password) user.password = password;
    if (salaryPassword !== undefined && salaryPassword !== '') user.salaryPassword = salaryPassword;

    const updatedUser = await user.save();
    await logAudit(req, 'USER_UPDATE', `Updated user ${user.email}. New status: ${user.status}, Role: ${user.role}`);

    res.status(200).json(updatedUser);
  } catch (error) {
    console.error('Error updating user:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid user ID.' });
    }
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0] || 'field';
      return res.status(400).json({ message: `Duplicate ${field} already exists.` });
    }
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Error updating user' });
  }
});

router.delete('/users/:id', restrictTo('Admin', 'Manager'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot delete your own account.' });
    }

    if (req.user.role === 'Manager' && user.role === 'Admin') {
      return res.status(403).json({ message: 'Managers cannot delete Admin accounts.' });
    }

    await User.findByIdAndDelete(req.params.id);
    await logAudit(req, 'USER_DELETE', `Deleted user ${user.email} (ID: ${user._id})`);

    res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid user ID.' });
    }
    res.status(500).json({ message: 'Error deleting user' });
  }
});

// ==========================================
// 3. BLOG MANAGEMENT (Admin, Manager, Staff)
// ==========================================
router.get('/blogs', restrictTo('Admin', 'Manager', 'Staff'), async (req, res) => {
  try {
    const search = req.query.search || '';
    const status = req.query.status || '';
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const query = {
      $and: [
        search ? { title: { $regex: search, $options: 'i' } } : {},
        status ? { status } : {}
      ]
    };

    const count = await Blog.countDocuments(query);
    const blogs = await Blog.find(query)
      .populate('author', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({ blogs, page, pages: Math.ceil(count / limit), total: count });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching blogs' });
  }
});

router.post('/blogs', restrictTo('Admin', 'Manager', 'Staff'), async (req, res) => {
  try {
    const { title, slug, content, status, seoTitle, seoDescription, seoKeywords, coverImage } = req.body;
    if (!title || !slug || !content) {
      return res.status(400).json({ message: 'Title, slug, and content are required.' });
    }

    const slugExists = await Blog.findOne({ slug });
    if (slugExists) return res.status(400).json({ message: 'Blog slug must be unique.' });

    const blog = await Blog.create({
      title,
      slug,
      content,
      status: status || 'Draft',
      author: req.user._id,
      seoTitle: seoTitle || title,
      seoDescription: seoDescription || '',
      seoKeywords: seoKeywords || [],
      coverImage: coverImage || ''
    });

    await logAudit(req, 'BLOG_CREATE', `Created blog "${title}" (Status: ${status})`);
    res.status(201).json(blog);
  } catch (error) {
    res.status(500).json({ message: 'Error creating blog' });
  }
});

router.put('/blogs/:id', restrictTo('Admin', 'Manager', 'Staff'), async (req, res) => {
  try {
    const { title, slug, content, status, seoTitle, seoDescription, seoKeywords, coverImage } = req.body;
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog post not found' });

    if (slug && slug !== blog.slug) {
      const slugExists = await Blog.findOne({ slug });
      if (slugExists) return res.status(400).json({ message: 'Blog slug must be unique.' });
    }

    blog.title = title || blog.title;
    blog.slug = slug || blog.slug;
    blog.content = content || blog.content;
    blog.status = status || blog.status;
    blog.seoTitle = seoTitle || blog.seoTitle;
    blog.seoDescription = seoDescription || blog.seoDescription;
    blog.seoKeywords = seoKeywords || blog.seoKeywords;
    blog.coverImage = coverImage !== undefined ? coverImage : blog.coverImage;

    const updatedBlog = await blog.save();
    await logAudit(req, 'BLOG_UPDATE', `Updated blog "${blog.title}"`);

    res.status(200).json(updatedBlog);
  } catch (error) {
    res.status(500).json({ message: 'Error updating blog' });
  }
});

router.delete('/blogs/:id', restrictTo('Admin', 'Manager'), async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog post not found' });

    await Blog.findByIdAndDelete(req.params.id);
    await logAudit(req, 'BLOG_DELETE', `Deleted blog "${blog.title}"`);

    res.status(200).json({ message: 'Blog deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting blog' });
  }
});

// ==========================================
// 4. CONTACTS / LEADS (Admin, Manager, Staff)
// ==========================================
router.get('/contacts', restrictTo('Admin', 'Manager', 'Staff'), async (req, res) => {
  try {
    const search = req.query.search || '';
    const status = req.query.status || '';
    const course = req.query.course || '';
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const query = {
      isDeleted: false,
      $and: [
        search ? {
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
            { contactNumber: { $regex: search, $options: 'i' } }
          ]
        } : {},
        status ? { status } : {},
        course ? { course } : {}
      ]
    };

    const count = await ContactSubmission.countDocuments(query);
    const leads = await ContactSubmission.find(query)
      .populate('assignedTo', 'name email role')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({ leads, page, pages: Math.ceil(count / limit), total: count });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching leads' });
  }
});

router.put('/contacts/:id', restrictTo('Admin', 'Manager', 'Staff'), async (req, res) => {
  try {
    const { status, assignedTo, note } = req.body;
    const lead = await ContactSubmission.findById(req.params.id);
    if (!lead || lead.isDeleted) return res.status(404).json({ message: 'Lead not found' });

    if (status) lead.status = status;
    if (assignedTo !== undefined) lead.assignedTo = assignedTo || null;
    if (note && note.trim()) lead.notes.push(`${req.user.name} (${new Date().toLocaleString()}): ${note}`);

    const updatedLead = await lead.save();
    await logAudit(req, 'LEAD_UPDATE', `Updated lead status/assignment for ${lead.name}`);

    res.status(200).json(updatedLead);
  } catch (error) {
    res.status(500).json({ message: 'Error updating lead' });
  }
});

// Soft Delete Lead
router.delete('/contacts/:id', restrictTo('Admin', 'Manager'), async (req, res) => {
  try {
    const lead = await ContactSubmission.findById(req.params.id);
    if (!lead || lead.isDeleted) return res.status(404).json({ message: 'Lead not found' });

    lead.isDeleted = true;
    await lead.save();

    await logAudit(req, 'LEAD_SOFT_DELETE', `Soft deleted lead from ${lead.name} (${lead.email})`);
    res.status(200).json({ message: 'Lead soft-deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting lead' });
  }
});

// ==========================================
// 5. SERVICE CONFIGURATIONS (Admin, Manager, Staff)
// ==========================================
router.get('/services', restrictTo('Admin', 'Manager', 'Staff'), async (req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: -1 });
    res.status(200).json(services);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching services' });
  }
});

router.post('/services', restrictTo('Admin', 'Manager'), async (req, res) => {
  try {
    const { title, description, icon, features, status } = req.body;
    if (!title || !description || !icon) {
      return res.status(400).json({ message: 'Title, description, and icon are required.' });
    }

    const service = await Service.create({ title, description, icon, features, status });
    await logAudit(req, 'SERVICE_CREATE', `Created service "${title}"`);

    res.status(201).json(service);
  } catch (error) {
    res.status(500).json({ message: 'Error creating service' });
  }
});

router.put('/services/:id', restrictTo('Admin', 'Manager'), async (req, res) => {
  try {
    const { title, description, icon, features, status } = req.body;
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });

    service.title = title || service.title;
    service.description = description || service.description;
    service.icon = icon || service.icon;
    service.features = features || service.features;
    service.status = status || service.status;

    const updatedService = await service.save();
    await logAudit(req, 'SERVICE_UPDATE', `Updated service "${service.title}"`);

    res.status(200).json(updatedService);
  } catch (error) {
    res.status(500).json({ message: 'Error updating service' });
  }
});

router.delete('/services/:id', restrictTo('Admin', 'Manager'), async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });

    await Service.findByIdAndDelete(req.params.id);
    await logAudit(req, 'SERVICE_DELETE', `Deleted service "${service.title}"`);

    res.status(200).json({ message: 'Service deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting service' });
  }
});

// ==========================================
// 6. SEO METADATA SETTINGS (Admin, Manager)
// ==========================================
router.get('/seo', restrictTo('Admin', 'Manager'), async (req, res) => {
  try {
    const seoSettings = await SeoPageSettings.find().sort({ pagePath: 1 });
    res.status(200).json(seoSettings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching SEO settings' });
  }
});

router.put('/seo', restrictTo('Admin', 'Manager'), async (req, res) => {
  try {
    const { pagePath, title, description, keywords } = req.body;
    if (!pagePath || !title || !description) {
      return res.status(400).json({ message: 'Page path, title, and description are required.' });
    }

    let seoSetting = await SeoPageSettings.findOne({ pagePath });
    if (seoSetting) {
      seoSetting.title = title;
      seoSetting.description = description;
      seoSetting.keywords = keywords || [];
      await seoSetting.save();
      await logAudit(req, 'SEO_UPDATE', `Updated SEO configurations for route: ${pagePath}`);
    } else {
      seoSetting = await SeoPageSettings.create({ pagePath, title, description, keywords });
      await logAudit(req, 'SEO_CREATE', `Created SEO configurations for route: ${pagePath}`);
    }

    res.status(200).json(seoSetting);
  } catch (error) {
    res.status(500).json({ message: 'Error saving SEO configurations' });
  }
});

router.delete('/seo/:id', restrictTo('Admin', 'Manager'), async (req, res) => {
  try {
    const seoSetting = await SeoPageSettings.findById(req.params.id);
    if (!seoSetting) return res.status(404).json({ message: 'SEO configuration not found' });

    await SeoPageSettings.findByIdAndDelete(req.params.id);
    await logAudit(req, 'SEO_DELETE', `Deleted SEO configurations for route: ${seoSetting.pagePath}`);

    res.status(200).json({ message: 'SEO settings deleted successfully' });
  } catch (error) {
    console.error('Error deleting SEO configuration:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid SEO configuration ID.' });
    }
    res.status(500).json({ message: 'Error deleting SEO configuration' });
  }
});

// ==========================================
// 7. SECURITY & AUDIT LOGS (Admin Only)
// ==========================================
router.get('/logs/audit', restrictTo('Admin'), async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 15;

    const count = await AuditLog.countDocuments();
    const logs = await AuditLog.find()
      .populate('performedBy', 'name email role')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({ logs, page, pages: Math.ceil(count / limit), total: count });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching audit logs' });
  }
});

router.get('/logs/security', restrictTo('Admin'), async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 15;

    const count = await SecurityLog.countDocuments();
    const logs = await SecurityLog.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({ logs, page, pages: Math.ceil(count / limit), total: count });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching security logs' });
  }
});

// ==========================================
// 8. DATABASE BACKUP & RESTORE (Admin Only)
// ==========================================
router.get('/backup/export', restrictTo('Admin'), async (req, res) => {
  try {
    const users = await User.find().select('-otp -otpExpires');
    const blogs = await Blog.find();
    const leads = await ContactSubmission.find();
    const services = await Service.find();
    const seo = await SeoPageSettings.find();

    const backupData = {
      exportedAt: new Date(),
      version: '1.0.0',
      data: {
        users,
        blogs,
        leads,
        services,
        seo
      }
    };

    await logAudit(req, 'DATABASE_BACKUP', 'Exported database collections backup JSON');

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename=shrix_db_backup.json');
    res.status(200).send(JSON.stringify(backupData, null, 2));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error generating database backup' });
  }
});

router.post('/backup/restore', restrictTo('Admin'), async (req, res) => {
  try {
    const { backupData } = req.body;
    if (!backupData || !backupData.data) {
      return res.status(400).json({ message: 'Invalid backup file contents.' });
    }

    const { users, blogs, leads, services, seo } = backupData.data;

    // Restore collections
    if (users && users.length) {
      await User.deleteMany({});
      await User.insertMany(users);
    }
    if (blogs && blogs.length) {
      await Blog.deleteMany({});
      await Blog.insertMany(blogs);
    }
    if (leads && leads.length) {
      await ContactSubmission.deleteMany({});
      await ContactSubmission.insertMany(leads);
    }
    if (services && services.length) {
      await Service.deleteMany({});
      await Service.insertMany(services);
    }
    if (seo && seo.length) {
      await SeoPageSettings.deleteMany({});
      await SeoPageSettings.insertMany(seo);
    }

    await logAudit(req, 'DATABASE_RESTORE', 'Restored database collections from backup JSON file');

    res.status(200).json({ success: true, message: 'Database restored successfully!' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error restoring database from backup file.' });
  }
});

module.exports = router;
