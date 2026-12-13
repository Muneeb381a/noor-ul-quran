const router = require('express').Router();
const ctrl = require('../controllers/userController');
const link = require('../controllers/linkController');
const { protect } = require('../middleware/authMiddleware');
const { allowRoles } = require('../middleware/roleMiddleware');

router.use(protect);
router.get('/profile', ctrl.getProfile);
router.put('/profile', ctrl.updateProfile);
router.get('/bookmarks', ctrl.getBookmarks);
router.post('/bookmarks', ctrl.addBookmark);
router.delete('/bookmarks/:id', ctrl.deleteBookmark);
router.get('/dua-favorites', ctrl.getDuaFavorites);
router.post('/dua-favorites', ctrl.addDuaFavorite);
router.delete('/dua-favorites/:duaId', ctrl.deleteDuaFavorite);
router.get('/qaida-progress', ctrl.getQaidaProgress);
router.put('/qaida-progress/:lessonNum', ctrl.updateQaidaProgress);

router.get('/students', allowRoles('teacher'), link.getStudents);
router.get('/children', allowRoles('parent'), link.getChildren);
router.post('/children/link', allowRoles('parent'), link.linkChild);
router.get('/children/:id/logs', allowRoles('parent'), link.getChildLogs);
router.post('/teachers/join', allowRoles('student'), link.joinTeacher);
router.get('/connections', allowRoles('student'), link.getConnections);
router.delete('/connections/:type/:id', allowRoles('student'), link.removeConnection);

module.exports = router;
