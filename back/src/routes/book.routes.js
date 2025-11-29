const express = require('express');
const router = express.Router();
const bookController = require('../controllers/book.controller');
const { authenticateToken, optionalAuth, authorize } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

// Public routes with optional authentication (to show borrow status for logged-in users)
router.get('/', optionalAuth, bookController.getAllBooks);
router.get('/:id', optionalAuth, bookController.getBookById);

// Admin/Librarian routes
router.post('/', authenticateToken, authorize('ADMIN', 'LIBRARIAN'), upload.single('coverImage'), bookController.createBook);
router.put('/:id', authenticateToken, authorize('ADMIN', 'LIBRARIAN'), upload.single('coverImage'), bookController.updateBook);
router.delete('/:id', authenticateToken, authorize('ADMIN', 'LIBRARIAN'), bookController.deleteBook);

module.exports = router;
