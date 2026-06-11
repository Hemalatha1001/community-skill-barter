const Material = require('../models/Material');
const path = require('path');

// @route POST /api/admin/upload
const adminUpload = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const { title, description, type } = req.body;
    
    const material = await Material.create({
      title: title || req.file.originalname,
      description: description || '',
      uploader: req.user._id,
      type: type || 'video',
      filePath: `/uploads/${req.file.filename}`,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      isPublic: true
    });

    res.status(201).json(material);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { adminUpload };
