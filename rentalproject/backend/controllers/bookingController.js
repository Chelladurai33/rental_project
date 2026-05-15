const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');

const createBooking = async (req, res) => {
  try {
    const { vehicleId, startDate, endDate, totalPrice } = req.body;
    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }
    // Check overlapping bookings
    const existing = await Booking.findOne({
      vehicle: vehicleId,
      status: { $in: ['pending', 'confirmed'] },
      $or: [
        { startDate: { $lt: new Date(endDate), $gte: new Date(startDate) } },
        { endDate: { $gt: new Date(startDate), $lte: new Date(endDate) } }
      ]
    });
    if (existing) {
      return res.status(400).json({ message: 'Vehicle already booked for these dates' });
    }
    const booking = await Booking.create({
      user: req.user._id,
      vehicle: vehicleId,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      totalPrice,
      status: 'pending'
    });
    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('vehicle')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// For vehicle owners (part-time workers): get all bookings on their vehicles
const getVehicleBookings = async (req, res) => {
  try {
    // Find all vehicles owned by this worker
    const myVehicles = await Vehicle.find({ userId: req.user._id });
    const vehicleIds = myVehicles.map(v => v._id);

    if (vehicleIds.length === 0) {
      return res.json({ bookings: [], vehicles: [], stats: { totalRides: 0, totalEarnings: 0, activeRides: 0, pendingRides: 0 } });
    }

    // Get all bookings for those vehicles, populate renter info
    const bookings = await Booking.find({ vehicle: { $in: vehicleIds } })
      .populate('vehicle')
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });

    // Compute summary stats
    const totalRides     = bookings.length;
    const totalEarnings  = bookings.filter(b => b.status !== 'cancelled').reduce((acc, b) => acc + (b.totalPrice || 0), 0);
    const activeRides    = bookings.filter(b => b.status === 'confirmed').length;
    const pendingRides   = bookings.filter(b => b.status === 'pending').length;

    res.json({
      bookings,
      vehicles: myVehicles,
      stats: { totalRides, totalEarnings, activeRides, pendingRides }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId)
      .populate('vehicle')
      .populate('user', 'name email phone');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    // Only allow the booking owner to view
    if (booking.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorised' });
    }
    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const confirmBooking = async (req, res) => {
  try {
    const { paymentMethod } = req.body;
    const booking = await Booking.findById(req.params.bookingId);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorised' });
    }
    booking.status = 'confirmed';
    booking.paymentMethod = paymentMethod || 'card';
    booking.paymentIntentId = `PAY-${Date.now()}`;
    await booking.save();
    res.json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorised' });
    }
    if (!['pending', 'confirmed'].includes(booking.status)) {
      return res.status(400).json({ message: 'Only pending or confirmed bookings can be cancelled' });
    }
    booking.status = 'cancelled';
    await booking.save();
    res.json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createBooking, getUserBookings, getVehicleBookings, getBookingById, confirmBooking, cancelBooking };
