// C:\Users\Rywen 9\Documents\WORK\1ere IEM\2024-2025\Stage\Stream_Diffusion (CLEAN)\backend\routes\userRoutes.js

const express = require('express');
// Import all necessary controller functions, including loginUser and getMe
const { registerUser, loginUser, getMe } = require('../controllers/userController');

const router = express.Router(); // Create a new router instance

// Define the route for user registration
// A POST request to /api/users will call the registerUser function
router.post('/', registerUser);

// Define the route for user login
// A POST request to /api/users/login will call the loginUser function
router.post('/login', loginUser);

// Define the route for getting current user data
// A GET request to /api/users/me will call the getMe function
router.get('/me', getMe);

module.exports = router;