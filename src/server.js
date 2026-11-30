require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
// Serve the integrated frontend bundle from the same Express origin. Uploaded files remain private.
app.use(express.static(path.join(__dirname, '..', 'public')));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', app: 'CampusSathi API' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/profile', require('./routes/profile'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/papers', require('./routes/papers'));
app.use('/api/lost-ids', require('./routes/lostIds'));
app.use('/api/canteen', require('./routes/canteen'));
app.use('/api/teachers', require('./routes/teachers'));
app.use('/api/print-queue', require('./routes/printQueue'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/attendance', require('./routes/attendance'));
app.use((err, _req, res, _next) => {
  console.error(err.message);
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ message: 'File is too large.' });
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  res.status(500).json({ message: process.env.NODE_ENV === 'production' ? 'Server error.' : err.message });
});
const PORT = process.env.PORT || 5000;
connectDB().then(() => app.listen(PORT, () => console.log(`CampusSathi API listening on ${PORT}`))).catch((e) => { console.error('DB connection failed:', e.message); process.exit(1); });
