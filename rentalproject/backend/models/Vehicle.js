const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  vehicleType: {
    type: String,
    enum: ['car', 'bike'],
    required: true
  },
  brand: {
    type: String,
    required: true
  },
  model: {
    type: String,
    required: true
  },
  year: {
    type: Number,
    required: true
  },
  vehicleNumber: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  pricePerDay: {
    type: Number,
    required: true,
    min: 0
  },
  seats: {
    type: Number,
    required: true
  },
  fuelType: {
    type: String,
    enum: ['Petrol', 'Diesel', 'Electric', 'Hybrid'],
    default: 'Petrol'
  },
  transmission: {
    type: String,
    enum: ['Manual', 'Automatic'],
    default: 'Manual'
  },
  address: {
    type: String,
    required: true
  },
  lat: {
    type: Number,
    required: true,
    default: 12.9716
  },
  lng: {
    type: Number,
    required: true,
    default: 77.5946
  },
  images: {
    vehiclePhoto: String,
    vehicleBookPhoto: String,
    pollutionCertificate: String,
    insurancePhoto: String
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Vehicle', vehicleSchema);