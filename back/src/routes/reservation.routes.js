const express = require('express');
const router = express.Router();
const reservationController = require('../controllers/reservation.controller');
const { authenticateToken, authorize } = require('../middleware/auth.middleware');

router.post('/', authenticateToken, reservationController.createReservation);
router.delete('/:id', authenticateToken, reservationController.cancelReservation);
router.get('/my-reservations', authenticateToken, reservationController.getMyReservations);
router.get('/', authenticateToken, authorize('ADMIN', 'LIBRARIAN'), reservationController.getAllReservations);

module.exports = router;
