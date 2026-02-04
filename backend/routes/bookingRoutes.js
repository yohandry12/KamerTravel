const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const authMiddleware = require('../middleware/authMiddleware');
const { bookingValidation } = require('../middleware/validationMiddleware');

router.get('/my-bookings', authMiddleware, bookingController.getTravelerBookings);
router.post('/', [authMiddleware, bookingValidation], bookingController.createBooking);
router.get('/:id', authMiddleware, bookingController.getBookingDetails);

// Agency specific routes for validation
router.post('/validate', authMiddleware, bookingController.validateTicket);
router.post('/confirm-payment', authMiddleware, bookingController.confirmPayment);
router.patch('/:id/cancel', authMiddleware, bookingController.cancelBooking);

module.exports = router;
