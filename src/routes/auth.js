const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');
const makeToken = (userId) => jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
const publicUser = (u) => ({ id: u._id, name: u.name, rollNumber: u.rollNumber, email: u.email, department: u.department, semester: u.semester, role: u.role });
router.post('/signup', async (req, res, next) => {
  try {
    const { name, identifier, email, rollNumber, password, department, semester } = req.body;
    if (!name || !password || !(identifier || email || rollNumber)) return res.status(400).json({ message: 'Name, identifier and password are required.' });
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters.' });
    const loginId = (identifier || rollNumber || email).trim();
    const isEmail = loginId.includes('@');
    const existing = await User.findOne(isEmail ? { email: loginId.toLowerCase() } : { rollNumber: loginId.toUpperCase() });
    if (existing) return res.status(409).json({ message: 'An account with this email/roll number already exists.' });
    const hash = await bcrypt.hash(password, 12);
    const user = await User.create({ name: name.trim(), password: hash, email: email || (isEmail ? loginId : undefined), rollNumber: rollNumber || (!isEmail ? loginId.toUpperCase() : undefined), department, semester });
    res.status(201).json({ token: makeToken(user._id), user: publicUser(user) });
  } catch (e) { next(e); }
});
router.post('/login', async (req, res, next) => {
  try {
    const identifier = String(req.body.identifier || req.body.email || req.body.rollNumber || '').trim();
    const password = String(req.body.password || '');
    if (!identifier || !password) return res.status(400).json({ message: 'Roll number/email and password are required.' });
    const user = await User.findOne(identifier.includes('@') ? { email: identifier.toLowerCase() } : { rollNumber: identifier.toUpperCase() });
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: 'Incorrect login credentials.' });
    res.json({ token: makeToken(user._id), user: publicUser(user) });
  } catch (e) { next(e); }
});
router.get('/me', auth, (req, res) => res.json({ user: publicUser(req.user) }));
module.exports = router;
