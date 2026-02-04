const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/uploadController');
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/profile', authMiddleware, upload.single('image'), uploadController.uploadProfileImage);
router.post('/agency-logo', authMiddleware, upload.single('image'), uploadController.uploadAgencyLogo);

module.exports = router;
