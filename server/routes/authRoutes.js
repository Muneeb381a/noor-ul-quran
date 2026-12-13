const router = require('express').Router();
const { body } = require('express-validator');
const { register, login, getMe } = require('../controllers/authController');
const { getInviteCode } = require('../controllers/linkController');
const { protect } = require('../middleware/authMiddleware');
const { allowRoles } = require('../middleware/roleMiddleware');

router.post('/register',
  [body('name').notEmpty(), body('email').isEmail(), body('password').isLength({ min: 6 }), body('role').optional().isIn(['student', 'teacher', 'parent'])],
  register
);
router.post('/login', login);
router.get('/me', protect, getMe);
router.post('/invite', protect, allowRoles('teacher', 'student'), getInviteCode);

module.exports = router;
