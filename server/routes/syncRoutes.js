const express = require('express');
const router = express.Router();
const { getSync, putSync, deleteSync } = require('../controllers/syncController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', getSync);
// larger than the general 50 kB limit, but still bounded
router.put('/', express.json({ limit: '600kb' }), putSync);
router.delete('/', deleteSync);

module.exports = router;
