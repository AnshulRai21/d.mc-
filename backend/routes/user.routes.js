const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const multer = require('multer');

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
       cb(null, true);
    } else {
       cb(new Error('Invalid file type. Only images are allowed.'));
    }
  }
});

router.put('/profile', authMiddleware.verifyToken, userController.updateProfile);
router.post('/avatar', authMiddleware.verifyToken, upload.single('avatar'), userController.updateProfileAvatar);
router.delete('/avatar', authMiddleware.verifyToken, userController.deleteProfileAvatar);
router.delete('/profile', authMiddleware.verifyToken, userController.deleteProfile);

module.exports = router;
