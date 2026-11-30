const router = require('express').Router();
const auth = require('../middleware/auth');
const Paper = require('../models/Paper');
const Notification = require('../models/Notification');
const Attendance = require('../models/Attendance');
const PrintJob = require('../models/PrintJob');
const LostId = require('../models/LostIdReport');
router.get('/', auth, async (req, res, next) => {
  try {
    const [papers, unread, attendance, jobs, idReports] = await Promise.all([
      Paper.countDocuments(),
      Notification.countDocuments({ read: false, $or: [{ recipient: req.user._id }, { recipient: null }] }),
      Attendance.find({ user: req.user._id }),
      PrintJob.countDocuments({ createdBy: req.user._id, status: { $in: ['queued', 'printing'] } }),
      LostId.countDocuments({ createdBy: req.user._id })
    ]);
    const totalHeld = attendance.reduce((s, a) => s + a.held, 0);
    const totalAttended = attendance.reduce((s, a) => s + a.attended, 0);
    res.json({ stats: { papers, unreadNotifications: unread, printJobsInQueue: jobs, lostIdReports: idReports, attendancePercentage: totalHeld ? Number((totalAttended / totalHeld * 100).toFixed(1)) : null }, recentActivity: [] });
  } catch (e) { next(e); }
});
module.exports = router;
