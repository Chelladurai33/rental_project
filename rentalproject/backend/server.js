const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Create uploads folder if it doesn't exist
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('📁 Uploads folder created');
}

// Serve uploaded files statically
app.use('/uploads', express.static(uploadDir));

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/rentride';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected successfully'))
  .catch((err) => console.error('❌ MongoDB connection error:', err));

// ============ MODELS ============
const User = require('./models/User');
const Vehicle = require('./models/Vehicle');

// ============ MULTER CONFIGURATION ============
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|pdf/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only images and PDF files are allowed'));
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: fileFilter
});

// ============ AUTH MIDDLEWARE ============
const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_key');
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

// ============ ROUTES ============
app.use('/api/auth', require('./routes/auth'));
app.use('/api/upload', require('./routes/upload'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/vehicles', require('./routes/vehicles'));

// ============ VEHICLE REGISTRATION (Legacy Support) ============
// Some components might still hit this endpoint directly
app.post('/api/vehicles/register', auth, upload.fields([
  { name: 'vehiclePhoto', maxCount: 1 },
  { name: 'vehicleBookPhoto', maxCount: 1 },
  { name: 'pollutionCertificate', maxCount: 1 },
  { name: 'insurancePhoto', maxCount: 1 }
]), async (req, res) => {
  try {
    console.log('🚗 Vehicle registration with files');
    console.log('Body:', req.body);
    console.log('Files:', req.files);

    const {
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

    // Check if user is part-time worker
    if (req.user.role !== 'part-time' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only part-time workers can register vehicles' });
    }

    // Check if vehicle number exists
    const existingVehicle = await Vehicle.findOne({ vehicleNumber: vehicleNumber.toUpperCase() });
    if (existingVehicle) {
      return res.status(400).json({ message: 'Vehicle number already registered' });
    }

    // Save file paths
    const images = {
      vehiclePhoto: req.files['vehiclePhoto'] ? `/uploads/${req.files['vehiclePhoto'][0].filename}` : null,
      vehicleBookPhoto: req.files['vehicleBookPhoto'] ? `/uploads/${req.files['vehicleBookPhoto'][0].filename}` : null,
      pollutionCertificate: req.files['pollutionCertificate'] ? `/uploads/${req.files['pollutionCertificate'][0].filename}` : null,
      insurancePhoto: req.files['insurancePhoto'] ? `/uploads/${req.files['insurancePhoto'][0].filename}` : null
    };

    // Create vehicle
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
      images,
      status: 'approved'
    });

    await vehicle.save();
    console.log('✅ Vehicle saved with ID:', vehicle._id);

    res.status(201).json({
      success: true,
      message: 'Vehicle registered successfully!',
      vehicle: {
        id: vehicle._id,
        brand: vehicle.brand,
        model: vehicle.model,
        vehicleNumber: vehicle.vehicleNumber
      }
    });

  } catch (error) {
    console.error('Vehicle registration error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all approved vehicles
app.get('/api/vehicles', async (req, res) => {
  try {
    const { type } = req.query;
    const query = { status: 'approved' };
    if (type) query.vehicleType = type;

    const vehicles = await Vehicle.find(query).sort({ createdAt: -1 });
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single vehicle
app.get('/api/vehicles/:id', async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }
    res.json(vehicle);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({ message: 'Server is working!', timestamp: new Date() });
});

// ============ ADDITIONAL ROUTES ============
app.use('/api/upload', require('./routes/upload'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/admin', require('./routes/admin'));

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 Server running on port ${PORT}`);
  console.log(`📱 API available at http://localhost:${PORT}/api`);
  console.log(`📁 Uploads folder: ${uploadDir}`);
  console.log(`🧪 Test endpoint: http://localhost:${PORT}/api/test\n`);
});