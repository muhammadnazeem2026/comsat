const router = require('express').Router();
const auth = require('../middleware/auth');
const Report = require('../models/LostIdReport');
const upload = require('../middleware/upload')('ids', ['.jpg', '.jpeg', '.png', '.webp'], 8 * 1024 * 1024);
router.use(auth);
router.get('/', async (req, res, next) => {
  try {
    const search = String(req.query.search || '').trim();
    const filter = search ? { $or: [{ studentName: { $regex: search, $options: 'i' } }, { rollNumber: { $regex: search, $options: 'i' } }] } : {};
    const reports = await Report.find(filter).sort({ createdAt: -1 }).limit(100).select('studentName rollNumber reportType description status createdAt');
    res.json({ reports });
  } catch (e) { next(e); }
});
router.post('/', upload.single('image'), async (req, res, next) => {
  try {
    const report = await Report.create({ studentName: req.body.studentName, rollNumber: req.body.rollNumber, description: req.body.description, reportType: req.body.reportType || 'lost', imagePath: req.file?.path || '', createdBy: req.user._id });
    res.status(201).json({ message: 'ID report created.', report: { ...report.toObject(), imagePath: undefined } });
  } catch (e) { next(e); }
});
router.patch('/:id/status', async (req, res, next) => {
  try {
    const valid = ['reported', 'possible-match', 'verified', 'returned', 'closed'];
    if (!valid.includes(req.body.status)) return res.status(400).json({ message: 'Invalid report status.' });
    const report = await Report.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!report) return res.status(404).json({ message: 'Report not found.' });
    res.json({ report });
  } catch (e) { next(e); }
});
module.exports = router;
