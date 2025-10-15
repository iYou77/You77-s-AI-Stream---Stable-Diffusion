// C:\Users\Rywen 9\Documents\WORK\1ere IEM\2024-2025\Stage\Stream_Diffusion (CLEAN)\backend\controllers\imageController.js

// Removed: const bcrypt = require('bcryptjs'); // Not needed here
// Removed: const User = require('../models/user'); // Duplicate and not directly used for image CRUD

const Image = require('../models/image'); // Import your Image Mongoose model

// @desc    Create a new image record
// @route   POST /api/images
// @access  Public (for now, until you add authentication)
const createImage = async (req, res) => {
  const { prompt, imageUrl } = req.body;

  if (!prompt || !imageUrl) {
    return res.status(400).json({ message: 'Please include both a prompt and an imageUrl' });
  }

  try {
    const newImage = await Image.create({
      prompt,
      imageUrl,
    });

    res.status(201).json(newImage);

  } catch (error) {
    console.error("Error creating image:", error);
    res.status(500).json({ message: 'Server error when creating image', error: error.message });
  }
};

// @desc    Get all image records
// @route   GET /api/images
// @access  Public
const getImages = async (req, res) => {
  try {
    const images = await Image.find();
    res.status(200).json(images);

  } catch (error) {
    console.error("Error fetching images:", error);
    res.status(500).json({ message: 'Server error when fetching images', error: error.message });
  }
};

// @desc    Update an image record
// @route   PUT /api/images/:id
// @access  Public (for now)
const updateImage = async (req, res) => {
  res.status(200).json({ message: `Update image placeholder for ID: ${req.params.id}`, receivedData: req.body });
};

// @desc    Delete an image record
// @route   DELETE /api/images/:id
// @access  Public (for now)
const deleteImage = async (req, res) => {
  res.status(200).json({ message: `Delete image placeholder for ID: ${req.params.id}` });
};

module.exports = {
  createImage,
  getImages,
  updateImage,
  deleteImage,
};