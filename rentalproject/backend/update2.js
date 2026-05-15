const mongoose = require('mongoose');
const Vehicle = require('./models/Vehicle');

mongoose.connect('mongodb://127.0.0.1:27017/rentride').then(async () => {
  const res = await Vehicle.updateMany(
    { lat: 12.9716, lng: 77.5946 },
    { $set: { lat: 10.5622550, lng: 77.5238895 } }
  );
  console.log('Updated Vehicles:', res);
  process.exit(0);
}).catch(console.error);
