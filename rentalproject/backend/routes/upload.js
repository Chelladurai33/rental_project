const express = require('express');
const multer = require('multer');
const cloudinary = require('../utils/cloudinary');
const { protect, workerOnly } = require('../middleware/auth');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/:folder', protect, workerOnly, upload.array('files', 10), async (req, res) => {
  try {
    const urls = [];
    for (const file of req.files) {
      const b64 = Buffer.from(file.buffer).toString('base64');
      const dataURI = `data:${file.mimetype};base64,${b64}`;
      const result = await cloudinary.uploader.upload(dataURI, {
        folder: `rental/${req.params.folder}`
      });
      urls.push(result.secure_url);
    }
    res.json({ urls });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;