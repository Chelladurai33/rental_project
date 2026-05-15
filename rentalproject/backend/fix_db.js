const mongoose = require('mongoose');
mongoose.connect('mongodb://localhost:27017/rentride').then(() => {
  const db = mongoose.connection.db;
  db.collection('vehicles').updateOne(
    { address: { $regex: /K\.Paramathi/i } },
    { $set: { lat: 11.0500, lng: 77.9200 } }
  ).then(res => {
    console.log('Updated:', res.modifiedCount);
    process.exit(0);
  });
});
