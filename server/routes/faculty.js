const express = require('express');
const User = require('../models/User');
const Skill = require('../models/Skill');
const Feedback = require('../models/Feedback');
const Certification = require('../models/Certification');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All faculty routes require faculty or admin
router.use(protect);
router.use(authorize('faculty', 'admin'));

// Delete feedback - must be before /students/:id routes
router.delete('/feedback/:id', async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id);
    if (!feedback) return res.status(404).json({ message: 'Feedback not found' });

    const isAdmin = req.user.role === 'admin';
    const facultyId = feedback.faculty && feedback.faculty._id ? feedback.faculty._id : feedback.faculty;
    const isOwner = String(facultyId) === String(req.user._id);
    if (!isAdmin && !isOwner) {
      return res.status(403).json({ message: 'You can only delete your own feedback' });
    }

    await Feedback.deleteOne({ _id: req.params.id });
    res.json({ message: 'Feedback deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all students
router.get('/students', async (req, res) => {
  try {
    const students = await User.find({ role: 'student', isActive: true })
      .select('-password')
      .sort({ name: 1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get student skills
router.get('/students/:id/skills', async (req, res) => {
  try {
    const skills = await Skill.find({ student: req.params.id })
      .sort({ createdAt: -1 });
    res.json(skills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Verify/Approve/Reject skill
router.patch('/skills/:id/verify', async (req, res) => {
  try {
    const skill = await Skill.findById(req.params.id);
    if (!skill) return res.status(404).json({ message: 'Skill not found' });

    const { status, remarks } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be approved or rejected' });
    }

    skill.status = status;
    skill.remarks = remarks || '';
    skill.verifiedBy = req.user._id;
    skill.verifiedAt = new Date();
    skill.updatedAt = new Date();
    await skill.save();

    res.json(skill);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add feedback to student
router.post('/students/:id/feedback', async (req, res) => {
  try {
    const feedback = await Feedback.create({
      student: req.params.id,
      faculty: req.user._id,
      skill: req.body.skillId || null,
      message: req.body.message,
      rating: req.body.rating || null
    });
    res.status(201).json(feedback);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get student feedback
router.get('/students/:id/feedback', async (req, res) => {
  try {
    const feedback = await Feedback.find({ student: req.params.id })
      .populate('faculty', 'name email')
      .sort({ createdAt: -1 });
    res.json(feedback);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Class performance overview
router.get('/performance', async (req, res) => {
  try {
    const students = await User.find({ role: 'student', isActive: true }).select('_id name');
    const stats = await Promise.all(students.map(async (s) => {
      const skills = await Skill.find({ student: s._id });
      const approved = skills.filter(sk => sk.status === 'approved').length;
      const pending = skills.filter(sk => sk.status === 'pending').length;
      const avgProficiency = skills.length
        ? skills.reduce((acc, sk) => {
            const levels = { Beginner: 1, Intermediate: 2, Advanced: 3, Expert: 4 };
            return acc + (levels[sk.proficiency] || 1);
          }, 0) / skills.length
        : 0;
      return { student: s, totalSkills: skills.length, approved, pending, avgProficiency };
    }));
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
