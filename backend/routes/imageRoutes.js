// Example: routes/imageRoutes.js
const express = require('express');
const router = express.Router();
const { createImage, getImages, updateImage, deleteImage } = require('../controllers/imageController');
// const { protect } = require('../middleware/authMiddleware'); // If you have authentication

router.route('/').post(createImage).get(getImages);
router.route('/:id').put(updateImage).delete(deleteImage);

module.exports = router;