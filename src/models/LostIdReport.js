const mongoose = require('mongoose');

const lostIdReportSchema = new mongoose.Schema({
  studentName: { type: String, required: true, trim: true },
  rollNumber: { type: String, required: true, trim: true, uppercase: true },
  description: { type: String, required: true, trim: true },
  reportType: { type: String, enum: ['lost', 'found'], default: 'lost' },
  imagePath: { type: String, default: '' },
  status: { type: String, enum: ['reported', 'possible-match', 'verified', 'returned', 'closed'], default: 'reported' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.models.LostIdReport || mongoose.model('LostIdReport', lostIdReportSchema);
