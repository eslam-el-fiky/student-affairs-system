const { Enrollment, Course, Payment, Request } = require('../models');
const { points, gpa, passedHours } = require('../utils/gpa');
const { DAYS, REQUEST_TYPES } = require('../utils/constants');
const { wrapAll } = require('../utils/asyncHandler');

// Every function only reads or writes req.student (the signed-in student's own rows).
const enrollments = (sid) => Enrollment.findAll({ where: { StudentId: sid }, include: Course, order: [['id', 'ASC']] });
const paidOf = async (sid) => Number(await Payment.sum('amount', { where: { StudentId: sid } })) || 0;
const toItems = (list) => list.map((e) => ({ score: e.score, hours: e.Course.hours }));

module.exports = wrapAll({
  dashboard: async (req, res) => {
    const s = req.student, items = toItems(await enrollments(s.id));
    res.render('student/dashboard', {
      active: 'dashboard', title: 'Dashboard',
      d: {
        name: s.name, studentNo: s.studentNo, faculty: s.faculty, year: s.year,
        gpa: gpa(items), passedHours: passedHours(items),
        remaining: s.feeTotal - await paidOf(s.id),
        openRequests: await Request.count({ where: { StudentId: s.id, status: 'Pending' } })
      }
    });
  },

  grades: async (req, res) => {
    const list = await enrollments(req.student.id);
    res.render('student/grades', {
      active: 'grades', title: 'My grades', gpa: gpa(toItems(list)),
      courses: list.map((e) => ({ name: e.Course.name, hours: e.Course.hours, score: e.score, points: e.score === null ? null : points(e.score) }))
    });
  },

  schedule: async (req, res) => {
    const list = await enrollments(req.student.id);
    const lectures = list.map((e) => e.Course)
      .sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || a.time.localeCompare(b.time));
    res.render('student/schedule', { active: 'schedule', title: 'My schedule', lectures });
  },

  fees: async (req, res) => {
    const total = req.student.feeTotal, paid = await paidOf(req.student.id);
    res.render('student/fees', { active: 'fees', title: 'Fees', total, paid, remaining: total - paid, pct: Math.round(paid / total * 100) });
  },

  // Demo payment: records the amount only. Connect a real payment gateway before production.
  pay: async (req, res) => {
    const amount = Number(req.body.amount);
    const remaining = req.student.feeTotal - await paidOf(req.student.id);
    if (!Number.isInteger(amount) || amount < 1 || amount > remaining) {
      res.flash('error', `Enter a whole amount between 1 and ${remaining}.`);
    } else {
      await Payment.create({ StudentId: req.student.id, amount });
      res.flash('success', 'Payment recorded');
    }
    res.redirect('/student/fees');
  },

  requests: async (req, res) => {
    const list = await Request.findAll({ where: { StudentId: req.student.id }, order: [['id', 'DESC']] });
    res.render('student/requests', { active: 'requests', title: 'My requests', list, types: REQUEST_TYPES });
  },

  createRequest: async (req, res) => {
    if (!REQUEST_TYPES.includes(req.body.type)) res.flash('error', 'Choose a valid request type.');
    else { await Request.create({ StudentId: req.student.id, type: req.body.type }); res.flash('success', 'Request submitted'); }
    res.redirect('/student/requests');
  }
});
