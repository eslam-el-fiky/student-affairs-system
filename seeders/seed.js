require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, User, Student, Course, Enrollment, Payment, Request } = require('../models');

const isEmpty = async () => (await User.count()) === 0;

const courseDefinitions = [
  ['CS201', 'Data Structures', 3, 'Sunday', '10:00', 'Hall 3'],
  ['CS220', 'Databases', 3, 'Monday', '12:00', 'Lab 2'],
  ['MA210', 'Discrete Mathematics', 2, 'Tuesday', '09:00', 'Hall 1'],
  ['CS330', 'Computer Networks', 3, 'Wednesday', '11:00', 'Hall 5'],
  ['MD101', 'Anatomy', 4, 'Sunday', '08:00', 'Amphitheater A'],
  ['MD102', 'Physiology', 4, 'Thursday', '10:00', 'Amphitheater B'],
  ['MD115', 'Biochemistry', 3, 'Tuesday', '13:00', 'Lab 4'],
  ['BU301', 'Advanced Accounting', 3, 'Monday', '09:00', 'Hall 7'],
  ['BU310', 'Marketing', 3, 'Wednesday', '12:00', 'Hall 2']
];

async function seedCourses(transaction) {
  const courses = {};
  for (const [code, name, hours, day, time, room] of courseDefinitions) {
    courses[code] = await Course.create(
      { code, name, hours, day, time, room },
      transaction ? { transaction } : {}
    );
  }
  return courses;
}

async function seed() {
  const hash = (p) => bcrypt.hash(p, 10);
  await User.create({ username: 'admin', passwordHash: await hash('admin12345'), role: 'admin' });

  const C = await seedCourses();

  const students = [
    { no: '20230101', pw: 'student123', name: 'Ahmed Mahmoud', faculty: 'Engineering', year: 3, fee: 12000, paid: 8000,
      scores: { CS201: 88, CS220: 92, MA210: 71, CS330: null }, reqs: [['Proof of enrollment', 'Approved']] },
    { no: '20230102', pw: 'student456', name: 'Sara Khaled', faculty: 'Medicine', year: 2, fee: 30000, paid: 30000,
      scores: { MD101: 95, MD102: 84, MD115: null }, reqs: [] },
    { no: '20230103', pw: 'student789', name: 'Mohamed Abdullah', faculty: 'Commerce', year: 4, fee: 9000, paid: 3000,
      scores: { BU301: 58, BU310: 66 }, reqs: [['Graduation certificate', 'Pending']] }
  ];
  for (const d of students) {
    const user = await User.create({ username: d.no, passwordHash: await hash(d.pw), role: 'student' });
    const s = await Student.create({ studentNo: d.no, name: d.name, faculty: d.faculty, year: d.year, feeTotal: d.fee, UserId: user.id });
    for (const [code, score] of Object.entries(d.scores)) await Enrollment.create({ StudentId: s.id, CourseId: C[code].id, score });
    if (d.paid) await Payment.create({ StudentId: s.id, amount: d.paid });
    for (const [type, status] of d.reqs) await Request.create({ StudentId: s.id, type, status });
  }
}

async function seedProduction() {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password || password.length < 12) {
    throw new Error('Production setup requires ADMIN_USERNAME and an ADMIN_PASSWORD of at least 12 characters.');
  }
  await sequelize.transaction(async (transaction) => {
    await User.create({
      username,
      passwordHash: await bcrypt.hash(password, 10),
      role: 'admin'
    }, { transaction });
    await seedCourses(transaction);
  });
}

module.exports = { seed, seedProduction, isEmpty };

// `npm run seed` resets the database and loads the demo data.
if (require.main === module) {
  (async () => {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('The demo seed is disabled in production.');
    }
    await sequelize.ensureDatabase();
    await sequelize.sync({ force: true });
    await seed();
    console.log('Database reset and demo data loaded.');
    process.exit(0);
  })().catch((e) => { console.error(e); process.exit(1); });
}
