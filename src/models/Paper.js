const mongoose = require('mongoose');

const paperSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  department: { type: String, required: true, trim: true },
  semester: { type: String, required: true, trim: true },
  type: { type: String, required: true, trim: true },
  yearOrTerm: { type: String, trim: true },
  fileName: { type: String, required: true },
  filePath: { type: String, required: true },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.models.Paper || mongoose.model('Paper', paperSchema);
