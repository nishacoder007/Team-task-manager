const express = require('express');
const { getAdminDashboard, getMemberDashboard } = require('../controllers/dashboard.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

const router = express.Router();

router.use(protect);

router.get('/admin', authorize('admin'), getAdminDashboard);
router.get('/member', getMemberDashboard); // Both can view member if needed, or strictly member

module.exports = router;
