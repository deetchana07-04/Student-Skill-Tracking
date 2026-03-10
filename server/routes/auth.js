const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'secret', { expiresIn: '30d' });
};

// @route   POST /api/auth/register
router.post('/register', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be 6+ chars'),
  body('role').isIn(['student', 'faculty']).withMessage('Role must be student or faculty')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, email, password, role, department, studentId, cgpa, yearOfStudy, attendancePercentage } = req.body;

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'User already exists with this email' });

    const userData = { name, email, password, role, department: department || '', studentId: studentId || '' };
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
      role: user.role,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/auth/login
router.post('/login', [
  body('email').isEmail(),
  body('password').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (!user.isActive) {
      return res.status(401).json({ message: 'Account is deactivated' });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  res.json(req.user);
});

// @route   PATCH /api/auth/profile (student updates own profile)
router.patch('/profile', protect, async (req, res) => {
  try {
    if (req.user.role !== 'student') return res.status(403).json({ message: 'Only students can update profile' });
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const { cgpa, yearOfStudy, attendancePercentage } = req.body;
    if (cgpa !== undefined && cgpa !== '' && cgpa !== null) {
      const val = parseFloat(cgpa);
      if (!isNaN(val)) user.cgpa = val;
    } else if (cgpa === '' || cgpa === null) user.cgpa = null;
    if (yearOfStudy !== undefined && yearOfStudy !== '' && yearOfStudy !== null) {
      const val = parseInt(yearOfStudy);
      if (!isNaN(val)) user.yearOfStudy = val;
    } else if (yearOfStudy === '' || yearOfStudy === null) user.yearOfStudy = null;
    if (attendancePercentage !== undefined && attendancePercentage !== '' && attendancePercentage !== null) {
      const val = parseFloat(attendancePercentage);
      if (!isNaN(val)) user.attendancePercentage = val;
    } else if (attendancePercentage === '' || attendancePercentage === null) user.attendancePercentage = null;
    user.updatedAt = new Date();
    await user.save();
    const u = await User.findById(user._id).select('-password');
    res.json(u);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
