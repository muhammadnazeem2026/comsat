const mongoose = require('mongoose');

const printJobSchema = new mongoose.Schema({
  token: { type: String, required: true, unique: true },
  queuePosition: { type: Number, required: true, min: 1 },
  fileName: { type: String, required: true },
  filePath: { type: String, required: true },
  printType: { type: String, trim: true },
  copies: { type: Number, required: true, min: 1, max: 50 },
  pages: { type: String, trim: true },
  location: { type: String, trim: true },
  status: { type: String, enum: ['queued', 'printing', 'completed', 'failed'], default: 'queued' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.models.PrintJob || mongoose.model('PrintJob', printJobSchema);
