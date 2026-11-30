const router = require('express').Router();
const auth = require('../middleware/auth');
const Crowd = require('../models/CrowdStatus');
const locations = ['Main Canteen', 'Library Café', 'Food Court'];
router.get('/', async (_req, res, next) => {
  try {
    for (const location of locations) await Crowd.updateOne({ location }, { $setOnInsert: { location, level: location === 'Library Café' ? 'Quiet' : location === 'Food Court' ? 'Busy' : 'Normal' } }, { upsert: true });
    const statuses = await Crowd.find({ location: { $in: locations } }).sort({ location: 1 });
    res.json({ locations: statuses });
  } catch (e) { next(e); }
});
router.put('/:location', auth, async (req, res, next) => {
  try {
    const level = req.body.level;
    if (!['Quiet', 'Normal', 'Busy'].includes(level)) return res.status(400).json({ message: 'Crowd level must be Quiet, Normal, or Busy.' });
    if (!locations.includes(req.params.location)) return res.status(404).json({ message: 'Canteen location not found.' });
    const result = await Crowd.findOneAndUpdate({ location: req.params.location }, { level, updatedBy: req.user._id }, { new: true, upsert: true });
    res.json({ status: result });
  } catch (e) { next(e); }
});
module.exports = router;
