const router = require('express').Router();
const auth = require('../middleware/auth');
const Notification = require('../models/Notification');
router.use(auth);
router.get('/', async (req, res, next) => {
  try {
    const notifications = await Notification.find({ $or: [{ recipient: req.user._id }, { recipient: null }] }).sort({ createdAt: -1 }).limit(100);
    res.json({ notifications, unread: notifications.filter(n => !n.read).length });
  } catch (e) { next(e); }
});
router.patch('/:id/read', async (req, res, next) => {
  try {
    const n = await Notification.findOneAndUpdate({ _id: req.params.id, $or: [{ recipient: req.user._id }, { recipient: null }] }, { read: true }, { new: true });
    if (!n) return res.status(404).json({ message: 'Notification not found.' });
    res.json({ notification: n });
  } catch (e) { next(e); }
});
router.patch('/read-all', async (req, res, next) => {
  try {
    await Notification.updateMany({ $or: [{ recipient: req.user._id }, { recipient: null }], read: false }, { read: true });
    res.json({ message: 'All notifications marked read.' });
  } catch (e) { next(e); }
});
module.exports = router;
