const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  department: { type: String, required: true, trim: true },
  office: { type: String, trim: true },
  availability: { type: String, trim: true }
}, { timestamps: true });

module.exports = mongoose.models.Teacher || mongoose.model('Teacher', teacherSchema);
