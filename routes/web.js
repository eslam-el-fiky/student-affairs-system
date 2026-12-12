const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const page = require('../controllers/pageController');
const auth = require('../controllers/authController');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 20, standardHeaders: true, legacyHeaders: false,
  handler: (req, res) => res.status(429).render('login', { active: 'login', username: '', error: 'Too many attempts. Try again in 15 minutes.' })
});

router.get('/', page.home);
router.get('/requirements', page.requirements);
router.get('/login', auth.showLogin);
router.post('/login', loginLimiter, auth.login);
router.post('/logout', auth.logout);

module.exports = router;
