const express = require('express');
const Skill = require('../models/Skill');
const Certification = require('../models/Certification');
const { protect, authorize } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// Get categories (for skill form)
router.get('/categories', protect, async (req, res) => {
  try {
    const SkillCategory = require('../models/SkillCategory');
    const cats = await SkillCategory.find().sort({ name: 1 }).select('name');
    res.json(cats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../../uploads/certifications');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /\.(pdf|jpg|jpeg|png)$/i;
    if (allowed.test(file.originalname)) cb(null, true);
    else cb(new Error('Only PDF and images allowed'));
  }
});

// Get my skills (student)
router.get('/my-skills', protect, authorize('student'), async (req, res) => {
  try {
    const skills = await Skill.find({ student: req.user._id })
      .sort({ createdAt: -1 });
    res.json(skills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add skill (student)
router.post('/', protect, authorize('student'), async (req, res) => {
  try {
    const skill = await Skill.create({
      ...req.body,
      student: req.user._id
    });
    res.status(201).json(skill);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update skill (student)
router.put('/:id', protect, authorize('student'), async (req, res) => {
  try {
    const skill = await Skill.findOne({ _id: req.params.id, student: req.user._id });
    if (!skill) return res.status(404).json({ message: 'Skill not found' });

    const { name, category, proficiency, description } = req.body;
    if (name) skill.name = name;
    if (category) skill.category = category;
    if (proficiency) skill.proficiency = proficiency;
    if (description !== undefined) skill.description = description;
    skill.status = 'pending';
    skill.updatedAt = new Date();

    await skill.save();
    res.json(skill);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete skill (student)
router.delete('/:id', protect, authorize('student'), async (req, res) => {
  try {
    const skill = await Skill.findOneAndDelete({ _id: req.params.id, student: req.user._id });
    if (!skill) return res.status(404).json({ message: 'Skill not found' });
    res.json({ message: 'Skill deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Upload certification
router.post('/certifications', protect, authorize('student'), upload.single('file'), async (req, res) => {
  try {
    const cert = await Certification.create({
      student: req.user._id,
      skill: req.body.skillId || null,
      title: req.body.title || 'Certification',
      issuingOrganization: req.body.issuingOrganization || '',
      issueDate: req.body.issueDate || null,
      fileUrl: req.file ? `/uploads/certifications/${req.file.filename}` : ''
    });
    res.status(201).json(cert);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get my certifications
router.get('/certifications/my', protect, authorize('student'), async (req, res) => {
  try {
    const certs = await Certification.find({ student: req.user._id }).sort({ createdAt: -1 });
    res.json(certs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
