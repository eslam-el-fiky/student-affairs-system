const bcrypt = require('bcryptjs');
const { User } = require('../models');
const { COOKIE, signToken } = require('../middleware/auth');
const { wrapAll } = require('../utils/asyncHandler');

module.exports = wrapAll({
  showLogin: async (req, res) => {
    if (req.user) return res.redirect(req.user.role === 'admin' ? '/admin/students' : '/student/dashboard');
    res.render('login', { active: 'login', error: '', username: '' });
  },

  login: async (req, res) => {
    const { username, password } = req.body || {};
    const fail = () => res.status(401).render('login', {
      active: 'login', username: typeof username === 'string' ? username : '',
      error: 'Wrong ID or password. Check your details and try again.'
    });
    if (typeof username !== 'string' || typeof password !== 'string') return fail();
    const user = await User.findOne({ where: { username: username.trim() } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) return fail();
    res.cookie('token', signToken(user), COOKIE);
    res.redirect(user.role === 'admin' ? '/admin/students' : '/student/dashboard');
  },

  logout: async (req, res) => { res.clearCookie('token'); res.redirect('/'); }
});
