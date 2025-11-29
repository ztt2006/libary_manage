const express = require('express');
const router = express.Router();
const borrowController = require('../controllers/borrow.controller');
const { authenticateToken, authorize } = require('../middleware/auth.middleware');

// Reader routes
router.post('/borrow', authenticateToken, borrowController.borrowBook);
router.post('/return/:id', authenticateToken, borrowController.returnBook);
router.post('/renew/:id', authenticateToken, borrowController.renewBook);
router.get('/my-borrows', authenticateToken, borrowController.getMyBorrows);
router.get('/my-history', authenticateToken, borrowController.getMyHistory);

// Admin/Librarian routes
router.get('/', authenticateToken, authorize('ADMIN', 'LIBRARIAN'), borrowController.getAllBorrows);
router.get('/:id', authenticateToken, authorize('ADMIN', 'LIBRARIAN'), borrowController.getBorrowById);

module.exports = router;
