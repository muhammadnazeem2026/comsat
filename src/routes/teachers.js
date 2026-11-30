const router = require('express').Router();
const Teacher = require('../models/Teacher');
router.get('/', async (req, res, next) => {
  try {
    const { search = '', department = 'All Departments' } = req.query;
    const filter = {};
    if (department !== 'All Departments') filter.department = department;
    if (search) filter.$or = [{ name: { $regex: search, $options: 'i' } }, { department: { $regex: search, $options: 'i' } }];
    res.json({ teachers: await Teacher.find(filter).sort({ name: 1 }) });
  } catch (e) { next(e); }
});
module.exports = router;
