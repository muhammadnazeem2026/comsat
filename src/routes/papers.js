const router = require('express').Router();
const Paper = require('../models/Paper');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload')('papers', ['.pdf', '.doc', '.docx'], 25 * 1024 * 1024);
router.get('/', async (req, res, next) => {
  try {
    const { subject, department, semester, type } = req.query;
    const filter = {};
    if (subject) filter.title = { $regex: String(subject), $options: 'i' };
    if (department && department !== 'All Departments') filter.department = department;
    if (semester && semester !== 'All Semesters') filter.semester = semester;
    if (type && type !== 'All material') filter.type = type;
    res.json({ papers: await Paper.find(filter).sort({ createdAt: -1 }).select('-filePath') });
  } catch (e) { next(e); }
});
router.post('/', auth, upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Please attach a paper or notes file.' });
    const { title, department, semester, type, yearOrTerm } = req.body;
    if (!title || !department || !semester || !type) return res.status(400).json({ message: 'Title, department, semester and material type are required.' });
    const paper = await Paper.create({ title, department, semester, type, yearOrTerm, fileName: req.file.originalname, filePath: req.file.path, uploadedBy: req.user._id });
    res.status(201).json({ paper: { ...paper.toObject(), filePath: undefined } });
  } catch (e) { next(e); }
});
router.get('/:id/download', async (req, res, next) => {
  try {
    const paper = await Paper.findById(req.params.id);
    if (!paper) return res.status(404).json({ message: 'Material not found.' });
    res.download(paper.filePath, paper.fileName);
  } catch (e) { next(e); }
});
module.exports = router;
