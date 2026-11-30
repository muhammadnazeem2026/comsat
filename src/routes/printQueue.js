const router = require('express').Router();
const auth = require('../middleware/auth');
const PrintJob = require('../models/PrintJob');
const upload = require('../middleware/upload')('print', ['.pdf', '.doc', '.docx'], 25 * 1024 * 1024);
router.use(auth);
router.get('/', async (req, res, next) => {
  try { res.json({ jobs: await PrintJob.find({ createdBy: req.user._id }).sort({ createdAt: -1 }).select('-filePath') }); }
  catch (e) { next(e); }
});
router.post('/', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Select a document to print.' });
    const copies = Math.max(1, Math.min(50, Number(req.body.copies) || 1));
    const count = await PrintJob.countDocuments({ status: { $in: ['queued', 'printing'] } });
    const token = `PS-${Math.floor(1000 + Math.random() * 9000)}`;
    const job = await PrintJob.create({ token, queuePosition: count + 1, fileName: req.file.originalname, filePath: req.file.path, printType: req.body.printType, copies, pages: req.body.pages, location: req.body.location, createdBy: req.user._id });
    res.status(201).json({ job: { ...job.toObject(), filePath: undefined } });
  } catch (e) { next(e); }
});
module.exports = router;
