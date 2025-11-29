const express = require('express');
const router = express.Router();
const logController = require('../controllers/log.controller');
const { authenticateToken, authorize } = require('../middleware/auth.middleware');

router.get('/operations', authenticateToken, authorize('ADMIN'), logController.getOperationLogs);
router.get('/logins', authenticateToken, authorize('ADMIN'), logController.getLoginLogs);

module.exports = router;
