const router = require('express').Router();
const { requireLogin, requireRole, loadStudent } = require('../middleware/auth');
const c = require('../controllers/studentController');

router.use(requireLogin, requireRole('student'), loadStudent);

router.get('/dashboard', c.dashboard);
router.get('/grades', c.grades);
router.get('/schedule', c.schedule);
router.get('/fees', c.fees);
router.post('/fees/pay', c.pay);
router.get('/requests', c.requests);
router.post('/requests', c.createRequest);

module.exports = router;
