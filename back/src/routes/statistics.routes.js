const express = require('express');
const router = express.Router();
const statisticsController = require('../controllers/statistics.controller');
const { authenticateToken, authorize } = require('../middleware/auth.middleware');

// Admin/Librarian only routes
router.get('/overview', authenticateToken, authorize('ADMIN', 'LIBRARIAN'), statisticsController.getOverview);
router.get('/borrow-trends', authenticateToken, authorize('ADMIN', 'LIBRARIAN'), statisticsController.getBorrowTrends);
router.get('/user-activity', authenticateToken, authorize('ADMIN', 'LIBRARIAN'), statisticsController.getUserActivity);

// Public routes (for all logged-in users)
router.get('/popular-books', authenticateToken, statisticsController.getPopularBooks);

module.exports = router;
