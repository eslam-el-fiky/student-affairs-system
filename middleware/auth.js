const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { User, Student } = require('../models');

let SECRET = process.env.JWT_SECRET;
if (!SECRET || SECRET === 'change-me') {
  if (process.env.NODE_ENV === 'production') { console.error('JWT_SECRET must be set in production.'); process.exit(1); }
  SECRET = crypto.randomBytes(32).toString('hex');
  console.warn('JWT_SECRET not set: using a temporary secret (sessions reset on restart).');
}

const COOKIE = { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', maxAge: 2 * 60 * 60 * 1000 };
const signToken = (user) => jwt.sign({ id: user.id, role: user.role }, SECRET, { expiresIn: '2h' });

// Runs on every page request: reads the cookie and exposes the signed-in user to controllers and views.
async function attachUser(req, res, next) {
  req.user = null;
  res.locals.currentUser = null;
  try {
    const token = req.cookies && req.cookies.token;
    if (token) {
      const payload = jwt.verify(token, SECRET);
      const user = await User.findByPk(payload.id, { include: Student });
      if (user) {
        req.user = user;
        res.locals.currentUser = { role: user.role, name: user.Student ? user.Student.name : 'Staff' };
      }
    }
  } catch (e) {
    res.clearCookie('token'); // invalid or expired token
  }
  next();
}

const requireLogin = (req, res, next) => (req.user ? next() : res.redirect('/login'));

const requireRole = (role) => (req, res, next) =>
  req.user.role === role ? next() : res.status(403).render('error', { status: 403, message: 'Access denied. This page is not available for your account.' });

// The student record always comes from the signed-in user, never from the URL or form data.
function loadStudent(req, res, next) {
  if (!req.user.Student) return res.status(404).render('error', { status: 404, message: 'Student record not found.' });
  req.student = req.user.Student;
  next();
}

module.exports = { COOKIE, signToken, attachUser, requireLogin, requireRole, loadStudent };
