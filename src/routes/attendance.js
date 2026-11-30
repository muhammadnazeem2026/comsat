const router = require('express').Router();
const auth = require('../middleware/auth');
const Attendance = require('../models/Attendance');
router.use(auth);
router.get('/', async (req, res, next) => {
  try { res.json({ records: await Attendance.find({ user: req.user._id }).sort({ courseName: 1 }) }); }
  catch (e) { next(e); }
});
router.post('/', async (req, res, next) => {
  try {
    const { courseName, held, attended } = req.body;
    if (!courseName || !Number.isInteger(Number(held)) || !Number.isInteger(Number(attended)) || Number(held) < 0 || Number(attended) < 0 || Number(attended) > Number(held)) return res.status(400).json({ message: 'Enter a course name and valid attended/held class counts.' });
    const record = await Attendance.create({ user: req.user._id, courseName, held: Number(held), attended: Number(attended) });
    res.status(201).json({ record, percentage: held > 0 ? (attended / held) * 100 : 0 });
  } catch (e) { next(e); }
});
router.post('/calculate-gpa', auth, (req, res) => {
  const courses = req.body.courses;
  if (!Array.isArray(courses) || !courses.length) return res.status(400).json({ message: 'Provide courses with credits and grade points.' });
  let creditSum = 0, weightedSum = 0;
  for (const c of courses) {
    const credits = Number(c.credits), gradePoints = Number(c.gradePoints);
    if (!Number.isFinite(credits) || credits <= 0 || !Number.isFinite(gradePoints) || gradePoints < 0 || gradePoints > 4) return res.status(400).json({ message: 'Each course needs positive credits and grade points between 0 and 4.' });
    creditSum += credits; weightedSum += credits * gradePoints;
  }
  res.json({ gpa: Number((weightedSum / creditSum).toFixed(2)), totalCredits: creditSum });
});
module.exports = router;
