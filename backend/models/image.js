// Example: models/image.js
const mongoose = require('mongoose');

const imageSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // Refers to your User model
    },
    prompt: {
      type: String,
      required: [true, 'Please add a prompt text'],
    },
    imageUrl: {
      type: String,
      required: true,
    },
    // Add other fields relevant to your images
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Image', imageSchema);