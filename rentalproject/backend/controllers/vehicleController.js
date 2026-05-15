const Vehicle = require('../models/Vehicle');

const getVehicles = async (req, res) => {
  try {
    const { type } = req.query;
    const filter = type ? { type } : {};
    const vehicles = await Vehicle.find(filter).populate('owner', 'name email');
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getVehicleById = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id).populate('owner');
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
    res.json(vehicle);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const addVehicle = async (req, res) => {
  try {
    const vehicle = new Vehicle({ ...req.body, owner: req.user._id });
    await vehicle.save();
    res.status(201).json(vehicle);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getVehicles, getVehicleById, addVehicle };