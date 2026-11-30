require('dotenv').config();
const connectDB = require('./config/db');
const Teacher = require('./models/Teacher');
const Notification = require('./models/Notification');
const Crowd = require('./models/CrowdStatus');
async function seed() {
  await connectDB();
  await Teacher.deleteMany({});
  await Teacher.insertMany([
    { name: 'Dr. Ayesha Khan', department: 'Computer Science', office: 'C-205', availability: 'Available' },
    { name: 'Dr. Ahmed Raza', department: 'Software Engineering', office: 'E-103', availability: 'In class' },
    { name: 'Dr. Fatima Iqbal', department: 'Mathematics', office: 'M-101', availability: 'Available' },
    { name: 'Mr. Hamza Malik', department: 'Computer Science', office: 'C-214', availability: 'By appointment' }
  ]);
  await Notification.deleteMany({ recipient: null });
  await Notification.insertMany([
    { title: 'Midterm exams schedule', message: 'Exam schedule is now available. Check with your department for details.' },
    { title: 'New past papers added', message: 'New course material has been added to the student library.' },
    { title: 'Campus Wi-Fi maintenance', message: 'Scheduled maintenance notice. Check official campus channels for details.' }
  ]);
  for (const [location, level] of [['Main Canteen', 'Normal'], ['Library Café', 'Quiet'], ['Food Court', 'Busy']]) {
    await Crowd.updateOne({ location }, { $setOnInsert: { location, level } }, { upsert: true });
  }
  console.log('CampusSathi seed data inserted');
  process.exit(0);
}
seed().catch(e => { console.error(e); process.exit(1); });
