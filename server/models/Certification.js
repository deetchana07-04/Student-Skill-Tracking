const mongoose = require('mongoose');

const certificationSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  skill: { type: mongoose.Schema.Types.ObjectId, ref: 'Skill' },
  title: { type: String, required: true, trim: true },
  issuingOrganization: { type: String, default: '' },
  issueDate: { type: Date },
  expiryDate: { type: Date },
  fileUrl: { type: String, default: '' },
  verified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Certification', certificationSchema);
