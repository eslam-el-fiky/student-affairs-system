const router = require('express').Router();
const { requireLogin, requireRole } = require('../middleware/auth');
const c = require('../controllers/adminController');

router.use(requireLogin, requireRole('admin'));

router.get('/students', c.students);
router.post('/students', c.createStudent);
router.post('/students/:id/delete', c.deleteStudent);
router.post('/students/:id/enroll', c.enroll);
router.get('/grades', c.grades);
router.post('/grades/:id', c.setScore);
router.get('/requests', c.requests);
router.post('/requests/:id/approve', c.approveRequest);

module.exports = router;
