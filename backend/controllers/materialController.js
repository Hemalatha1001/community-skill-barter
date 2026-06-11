const Material = require('../models/Material');
const LiveSession = require('../models/LiveSession');
const path = require('path');
const fs = require('fs');

// @route POST /api/materials/upload
const uploadMaterial = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const { title, description, sessionId, skillId, isPublic } = req.body;

    const material = await Material.create({
      title,
      description,
      uploader: req.user._id,
      session: sessionId || null,
      skill: skillId || null,
      type: req.file.mimetype.startsWith('video/') ? 'video'
        : req.file.mimetype === 'application/pdf' ? 'pdf'
        : req.file.mimetype.startsWith('image/') ? 'image'
        : 'document',
      filePath: req.file.path.replace(/\\/g, '/'),
      fileName: req.file.originalname,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      isPublic: isPublic !== 'false',
    });

    if (sessionId) {
      const session = await LiveSession.findByIdAndUpdate(sessionId, { $push: { materials: material._id } });
      
      // Notify participants
      const { sendNotification } = require('../utils/notificationHelper');
      for (const participantId of session.participants) {
        await sendNotification(participantId, {
          title: 'New Material Shared',
          message: `The mentor shared a new file: ${title}`,
          type: 'info',
          relatedId: sessionId,
          relatedModel: 'LiveSession'
        });
      }
    }

    res.status(201).json(material);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/materials
const getMaterials = async (req, res) => {
  try {
    const { sessionId, skillId, type } = req.query;
    let query = { isPublic: true };
    if (sessionId) query.session = sessionId;
    if (skillId) query.skill = skillId;
    if (type) query.type = type;
    const materials = await Material.find(query)
      .populate('uploader', 'name avatar')
      .populate('skill', 'name')
      .sort('-createdAt');
    res.json(materials);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/materials/:id/download
const downloadMaterial = async (req, res) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) return res.status(404).json({ message: 'Material not found' });
    
    // Increment download count
    material.downloadCount += 1;
    await material.save();
    
    const absPath = path.resolve(material.filePath);
    res.download(absPath, material.fileName);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route DELETE /api/materials/:id
const deleteMaterial = async (req, res) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) return res.status(404).json({ message: 'Not found' });
    if (material.uploader.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });
    const absPath = path.resolve(material.filePath);
    if (fs.existsSync(absPath)) fs.unlinkSync(absPath);
    await material.deleteOne();
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { uploadMaterial, getMaterials, downloadMaterial, deleteMaterial };
