const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Vehicle = require('../models/Vehicle');
const { protect: auth } = require('../middleware/auth');

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images and PDF files are allowed'));
    }
  }
});

// Register vehicle with documents
router.post('/register', auth, upload.fields([
  { name: 'vehiclePhoto', maxCount: 1 },
  { name: 'vehicleBookPhoto', maxCount: 1 },
  { name: 'pollutionCertificate', maxCount: 1 },
  { name: 'insurancePhoto', maxCount: 1 }
]), async (req, res) => {
  try {
    const {
      userId,
      vehicleType,
      brand,
      model,
      year,
      vehicleNumber,
      pricePerDay,
      seats,
      fuelType,
      transmission,
      address,
      lat,
      lng
    } = req.body;

    // Check if vehicle number already exists
    const existingVehicle = await Vehicle.findOne({ vehicleNumber: vehicleNumber.toUpperCase() });
    if (existingVehicle) {
      return res.status(400).json({ message: 'Vehicle number already registered' });
    }

    // Create vehicle document
    const vehicle = new Vehicle({
      userId: req.user._id,
      vehicleType,
      brand,
      model,
      year: parseInt(year),
      vehicleNumber: vehicleNumber.toUpperCase(),
      pricePerDay: parseInt(pricePerDay),
      seats: parseInt(seats),
      fuelType,
      transmission,
      address,
      lat: lat ? parseFloat(lat) : 12.9716,
      lng: lng ? parseFloat(lng) : 77.5946,
      images: {
        vehiclePhoto: req.files['vehiclePhoto'] ? `/uploads/${req.files['vehiclePhoto'][0].filename}` : null,
        vehicleBookPhoto: req.files['vehicleBookPhoto'] ? `/uploads/${req.files['vehicleBookPhoto'][0].filename}` : null,
        pollutionCertificate: req.files['pollutionCertificate'] ? `/uploads/${req.files['pollutionCertificate'][0].filename}` : null,
        insurancePhoto: req.files['insurancePhoto'] ? `/uploads/${req.files['insurancePhoto'][0].filename}` : null
      }
    });

    await vehicle.save();

    res.status(201).json({
      message: 'Vehicle registered successfully! Awaiting admin approval',
      vehicle: vehicle
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all vehicles (for admin/workers)
router.get('/my-vehicles', auth, async (req, res) => {
  try {
    const userId = req.user.id; // Assuming auth middleware sets req.user
    const vehicles = await Vehicle.find({ userId }).sort({ createdAt: -1 });
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get pending vehicles (for admin)
router.get('/pending', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    const vehicles = await Vehicle.find({ status: 'pending' }).populate('userId', 'name email phone');
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Approve vehicle (admin only)
router.put('/:id/approve', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const vehicle = await Vehicle.findByIdAndUpdate(
      req.params.id,
      { status: 'approved', isAvailable: true },
      { new: true }
    );

    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    res.json({ message: 'Vehicle approved successfully', vehicle });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;