const mongoose = require('mongoose');

const crowdStatusSchema = new mongoose.Schema({
  location: { type: String, required: true, unique: true, trim: true },
  level: { type: String, enum: ['Quiet', 'Normal', 'Busy'], required: true },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.models.CrowdStatus || mongoose.model('CrowdStatus', crowdStatusSchema);
