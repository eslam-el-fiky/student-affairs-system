const { wrapAll } = require('../utils/asyncHandler');

const MODULES = [
  ['Enrollment', ['Student profile', 'University ID']], ['Courses & grades', ['Grade entry', 'GPA calculation']],
  ['Class schedule', ['Lectures', 'Rooms']], ['Fees & payments', ['Tuition', 'Payment records']],
  ['Requests & documents', ['Proof of enrollment', 'Graduation certificate']], ['Reports', ['Dashboard', 'Faculty statistics']]
];
const REQUIREMENTS = {
  'Functional': [
    ['Students', 'Add and delete student records with a unique university ID'], ['Access', 'Each student sees only their own data after signing in'],
    ['Courses', 'Enroll students in courses and prevent duplicate enrollment'], ['Schedule', 'Personal timetable for every student'],
    ['Grades', 'Grade entry by staff and automatic GPA calculation'], ['Grades', 'Official transcript as PDF (planned)'],
    ['Fees', 'Set tuition, record payments and track the balance'], ['Requests', 'Submit document requests and track their status'],
    ['Notifications', 'Announcements and alerts (planned)'], ['Reports', 'Dashboard and Excel / PDF export (planned)']
  ],
  'Non-functional': [
    ['Security', 'Hashed passwords (bcrypt) and signed JWT in an httpOnly cookie'], ['Security', 'Role-based access enforced on the server'],
    ['Security', 'Login rate limiting and secure HTTP headers (Helmet)'], ['Performance', 'Responses under 2 seconds during registration peaks'],
    ['Availability', '99.5% uptime during results periods'], ['Backup', 'Daily database backup and restore'],
    ['Audit', 'Audit log for grade and payment changes (planned)'], ['Responsive', 'Works on phone, tablet and desktop']
  ],
  'Roles': [
    ['Admin', 'Users, permissions and settings'], ['Student affairs staff', 'Enrollment, records and requests'],
    ['Instructor', 'Grades, attendance and advising (planned)'], ['Student', 'Own profile, grades, schedule, fees and requests only'],
    ['Treasury', 'Collections and receipts (planned)']
  ],
  'Tech stack': [
    ['Pattern', 'MVC: models, views, controllers, routes, middleware'], ['Server', 'Node.js with Express'], ['Views', 'EJS templates'],
    ['ORM', 'Sequelize'], ['Database', 'MySQL by default; MariaDB, SQL Server or PostgreSQL by configuration'], ['Auth', 'JWT in an httpOnly cookie, bcryptjs']
  ]
};

module.exports = wrapAll({
  home: async (req, res) => res.render('home', { active: 'home', modules: MODULES }),
  requirements: async (req, res) => {
    const tabs = Object.keys(REQUIREMENTS);
    const tab = Math.min(Math.max(parseInt(req.query.tab, 10) || 0, 0), tabs.length - 1);
    res.render('requirements', { active: 'requirements', tabs, tab, items: REQUIREMENTS[tabs[tab]] });
  }
});
