const express = require('express');
const router = express.Router();
const announcementController = require('../controllers/announcement.controller');
const { authenticateToken, authorize } = require('../middleware/auth.middleware');

router.get('/', announcementController.getAllAnnouncements);
router.get('/:id', announcementController.getAnnouncementById);
router.post('/', authenticateToken, authorize('ADMIN', 'LIBRARIAN'), announcementController.createAnnouncement);
router.put('/:id', authenticateToken, authorize('ADMIN', 'LIBRARIAN'), announcementController.updateAnnouncement);
router.delete('/:id', authenticateToken, authorize('ADMIN', 'LIBRARIAN'), announcementController.deleteAnnouncement);

module.exports = router;
