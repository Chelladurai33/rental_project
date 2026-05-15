const express = require('express');
const { createBooking, getUserBookings, getVehicleBookings, getBookingById, confirmBooking, cancelBooking } = require('../controllers/bookingController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.post('/', protect, createBooking);
router.get('/me', protect, getUserBookings);
router.get('/my-vehicles', protect, getVehicleBookings);
router.get('/:bookingId', protect, getBookingById);
router.post('/:bookingId/confirm', protect, confirmBooking);
router.patch('/:bookingId/cancel', protect, cancelBooking);

module.exports = router;