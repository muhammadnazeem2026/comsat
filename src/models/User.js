const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  password: { type: String, required: true },
  email: { type: String, trim: true, lowercase: true, unique: true, sparse: true },
  rollNumber: { type: String, trim: true, uppercase: true, unique: true, sparse: true },
  department: { type: String, trim: true },
  semester: { type: String, trim: true },
  role: { type: String, enum: ['student', 'admin'], default: 'student' }
}, { timestamps: true });

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
