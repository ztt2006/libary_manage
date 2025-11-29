const express = require('express');
const router = express.Router();
const settingController = require('../controllers/setting.controller');
const { authenticateToken, authorize } = require('../middleware/auth.middleware');

router.get('/', settingController.getAllSettings);
router.put('/', authenticateToken, authorize('ADMIN'), settingController.updateSettings);

module.exports = router;
