const express = require('express');
const Feedback = require('../models/Feedback');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Get my feedback (student)
router.get('/my', protect, authorize('student'), async (req, res) => {
  try {
    const feedback = await Feedback.find({ student: req.user._id })
      .populate('faculty', 'name email')
      .populate('skill', 'name proficiency')
      .sort({ createdAt: -1 });
    res.json(feedback);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
