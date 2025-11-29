const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { authenticateToken, authorize } = require('../middleware/auth.middleware');

// Admin only routes
router.get('/', authenticateToken, authorize('ADMIN', 'LIBRARIAN'), userController.getAllUsers);
router.get('/:id', authenticateToken, authorize('ADMIN', 'LIBRARIAN'), userController.getUserById);
router.post('/', authenticateToken, authorize('ADMIN'), userController.createUser);
router.put('/:id', authenticateToken, authorize('ADMIN'), userController.updateUser);
router.delete('/:id', authenticateToken, authorize('ADMIN'), userController.deleteUser);
router.patch('/:id/status', authenticateToken, authorize('ADMIN'), userController.toggleUserStatus);

module.exports = router;
