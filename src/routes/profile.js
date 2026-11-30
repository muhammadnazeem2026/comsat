const router = require('express').Router();
const auth = require('../middleware/auth');
router.get('/', auth, (req, res) => res.json({ profile: { id: req.user._id, name: req.user.name, rollNumber: req.user.rollNumber, email: req.user.email, department: req.user.department, semester: req.user.semester } }));
router.patch('/', auth, async (req, res, next) => {
  try {
    const allowed = ['name', 'department', 'semester'];
    allowed.forEach((key) => { if (typeof req.body[key] === 'string' && req.body[key].trim()) req.user[key] = req.body[key].trim(); });
    await req.user.save();
    res.json({ message: 'Profile updated.', profile: { id: req.user._id, name: req.user.name, rollNumber: req.user.rollNumber, email: req.user.email, department: req.user.department, semester: req.user.semester } });
  } catch (e) { next(e); }
});
module.exports = router;
