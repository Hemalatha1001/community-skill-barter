const express = require('express');
const router = express.Router();
const { uploadMaterial, getMaterials, downloadMaterial, deleteMaterial } = require('../controllers/materialController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', getMaterials);
router.post('/upload', protect, upload.single('file'), uploadMaterial);
router.get('/:id/download', downloadMaterial);
router.delete('/:id', protect, deleteMaterial);

module.exports = router;
