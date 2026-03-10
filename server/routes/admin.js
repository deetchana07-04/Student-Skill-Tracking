const express = require('express');
const User = require('../models/User');
const Skill = require('../models/Skill');
const SkillCategory = require('../models/SkillCategory');
const { protect, authorize } = require('../middleware/auth');
const bcrypt = require('bcryptjs');

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

// Get all users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add user (student/faculty)
router.post('/users', async (req, res) => {
  try {
    const { name, email, password, role, department, studentId, cgpa, yearOfStudy, attendancePercentage } = req.body;
    if (!['student', 'faculty'].includes(role)) {
      return res.status(400).json({ message: 'Role must be student or faculty' });
    }

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });

    const userData = { name, email, password: password || 'password123', role, department: department || '', studentId: studentId || '' };
    if (role === 'student') {
      if (cgpa != null && cgpa !== '') userData.cgpa = parseFloat(cgpa);
      if (yearOfStudy != null && yearOfStudy !== '') userData.yearOfStudy = parseInt(yearOfStudy);
      if (attendancePercentage != null && attendancePercentage !== '') userData.attendancePercentage = parseFloat(attendancePercentage);
    }
    const user = await User.create(userData);

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user
router.put('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const { name, email, role, isActive, department, studentId, cgpa, yearOfStudy, attendancePercentage } = req.body;
    if (name) user.name = name;
    if (email) user.email = email;
    if (role) user.role = role;
    if (typeof isActive === 'boolean') user.isActive = isActive;
    if (department !== undefined) user.department = department;
    if (studentId !== undefined) user.studentId = studentId;
    if (user.role === 'student') {
      if (cgpa !== undefined && cgpa !== '') user.cgpa = parseFloat(cgpa);
      if (yearOfStudy !== undefined && yearOfStudy !== '') user.yearOfStudy = parseInt(yearOfStudy);
      if (attendancePercentage !== undefined && attendancePercentage !== '') user.attendancePercentage = parseFloat(attendancePercentage);
    }
    if (req.body.password) user.password = req.body.password;
    user.updatedAt = new Date();
    await user.save();

    const u = await User.findById(user._id).select('-password');
    res.json(u);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete user
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ message: 'Cannot delete admin' });

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Skill categories CRUD
router.get('/categories', async (req, res) => {
  try {
    const categories = await SkillCategory.find().sort({ name: 1 });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/categories', async (req, res) => {
  try {
    const category = await SkillCategory.create({
      ...req.body,
      createdBy: req.user._id
    });
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/categories/:id', async (req, res) => {
  try {
    const category = await SkillCategory.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json(category);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/categories/:id', async (req, res) => {
  try {
    await SkillCategory.findByIdAndDelete(req.params.id);
    res.json({ message: 'Category deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const students = await User.countDocuments({ role: 'student', isActive: true });
    const faculty = await User.countDocuments({ role: 'faculty', isActive: true });
    const skills = await Skill.countDocuments();
    const pendingSkills = await Skill.countDocuments({ status: 'pending' });
    res.json({ students, faculty, skills, pendingSkills });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Reports
router.get('/reports/skills-summary', async (req, res) => {
  try {
    const summary = await Skill.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 }, approved: { $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] } } } },
      { $sort: { count: -1 } }
    ]);
    res.json(summary);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
