const bcrypt = require('bcryptjs');
const { sequelize, User, Student, Course, Enrollment, Payment, Request } = require('../models');
const { gpa } = require('../utils/gpa');
const { FACULTIES } = require('../utils/constants');
const { wrapAll } = require('../utils/asyncHandler');

module.exports = wrapAll({
  students: async (req, res) => {
    const list = await Student.findAll({ include: [{ model: Enrollment, include: [Course] }, Payment], order: [['id', 'ASC']] });
    const students = list.map((s) => ({
      id: s.id, studentNo: s.studentNo, name: s.name, faculty: s.faculty, year: s.year,
      gpa: gpa(s.Enrollments.map((e) => ({ score: e.score, hours: e.Course.hours }))),
      remaining: s.feeTotal - s.Payments.reduce((a, p) => a + p.amount, 0)
    }));
    res.render('admin/students', { active: 'students', title: 'Students', students, faculties: FACULTIES });
  },

  createStudent: async (req, res) => {
    const { name, faculty, year, password } = req.body;
    const y = Number(year);
    let error = '';
    if (typeof name !== 'string' || !name.trim()) error = 'Enter the student name.';
    else if (!FACULTIES.includes(faculty)) error = 'Choose a faculty.';
    else if (!Number.isInteger(y) || y < 1 || y > 7) error = 'Year must be between 1 and 7.';
    else if (typeof password !== 'string' || password.length < 6) error = 'Password must be at least 6 characters.';
    if (error) { res.flash('error', error); return res.redirect('/admin/students'); }

    const last = await Student.findOne({ order: [['id', 'DESC']] });
    const studentNo = last ? String(Number(last.studentNo) + 1) : '20230101';
    await sequelize.transaction(async (t) => {
      const user = await User.create({ username: studentNo, passwordHash: await bcrypt.hash(password, 10), role: 'student' }, { transaction: t });
      await Student.create({ studentNo, name: name.trim(), faculty, year: y, UserId: user.id }, { transaction: t });
    });
    res.flash('success', `Student added. ID: ${studentNo}`);
    res.redirect('/admin/students');
  },

  deleteStudent: async (req, res) => {
    const s = await Student.findByPk(req.params.id);
    if (!s) { res.flash('error', 'Student not found.'); return res.redirect('/admin/students'); }
    await sequelize.transaction(async (t) => {
      const where = { where: { StudentId: s.id }, transaction: t };
      await Enrollment.destroy(where); await Payment.destroy(where); await Request.destroy(where);
      await s.destroy({ transaction: t });
      await User.destroy({ where: { id: s.UserId }, transaction: t });
    });
    res.flash('success', 'Student deleted');
    res.redirect('/admin/students');
  },

  grades: async (req, res) => {
    const students = await Student.findAll({ order: [['id', 'ASC']] });
    if (!students.length) return res.render('admin/grades', { active: 'grades', title: 'Grade entry', students, selected: null, enrollments: [], courses: [] });
    const selected = students.find((s) => String(s.id) === String(req.query.student)) || students[0];
    const enrollments = await Enrollment.findAll({ where: { StudentId: selected.id }, include: Course, order: [['id', 'ASC']] });
    const courses = await Course.findAll({ order: [['code', 'ASC']] });
    res.render('admin/grades', { active: 'grades', title: 'Grade entry', students, selected, enrollments, courses });
  },

  enroll: async (req, res) => {
    const s = await Student.findByPk(req.params.id);
    const c = await Course.findByPk(req.body.courseId);
    if (!s || !c) { res.flash('error', 'Student or course not found.'); return res.redirect('/admin/grades'); }
    if (await Enrollment.findOne({ where: { StudentId: s.id, CourseId: c.id } })) res.flash('error', 'The student is already enrolled in this course.');
    else { await Enrollment.create({ StudentId: s.id, CourseId: c.id, score: null }); res.flash('success', 'Student enrolled'); }
    res.redirect('/admin/grades?student=' + s.id);
  },

  setScore: async (req, res) => {
    const e = await Enrollment.findByPk(req.params.id);
    if (!e) { res.flash('error', 'Enrollment not found.'); return res.redirect('/admin/grades'); }
    const raw = String(req.body.score ?? '').trim();
    const score = raw === '' ? null : Number(raw);
    if (score !== null && (!Number.isInteger(score) || score < 0 || score > 100)) res.flash('error', 'Score must be a whole number from 0 to 100.');
    else { e.score = score; await e.save(); res.flash('success', 'Score saved'); }
    res.redirect('/admin/grades?student=' + e.StudentId);
  },

  requests: async (req, res) => {
    const list = await Request.findAll({ include: Student, order: [['id', 'DESC']] });
    res.render('admin/requests', { active: 'requests', title: 'Requests', list });
  },

  approveRequest: async (req, res) => {
    const r = await Request.findByPk(req.params.id);
    if (!r) res.flash('error', 'Request not found.');
    else { r.status = 'Approved'; await r.save(); res.flash('success', 'Request approved'); }
    res.redirect('/admin/requests');
  }
});
