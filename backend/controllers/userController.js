// C:\Users\Rywen 9\Documents\WORK\1ere IEM\2024-2025\Stage\Stream_Diffusion (CLEAN)\backend\controllers\userController.js

const User = require('../models/user'); // Import your User Mongoose model
const bcrypt = require('bcryptjs'); // Import bcryptjs for password hashing (still needed for matchPassword)
const jwt = require('jsonwebtoken'); // Import jsonwebtoken for creating tokens

// @desc    Register a new user
// @route   POST /api/users
// @access  Public
const registerUser = async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ message: 'Please add all fields (username, email, password)' });
  }

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // --- CRITICAL CHANGE FOR REGISTRATION ---
    // REMOVED: const salt = await bcrypt.genSalt(10);
    // REMOVED: const hashedPassword = await bcrypt.hash(password, salt);
    // The password hashing is now handled automatically by the pre('save') hook in your user.js model.
    // We pass the plain-text password, and the model will hash it before saving.
    const user = await User.create({
      username,
      email,
      password: password, // Pass the plain-text password here
    });

    if (user) {
      res.status(201).json({
        _id: user.id,
        username: user.username,
        email: user.email,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error('Error registering user:', error);
    res.status(500).json({ message: 'Server error during registration', error: error.message });
  }
};

// @desc    Authenticate a user (Login)
// @route   POST /api/users/login
// @access  Public
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  console.log('Login attempt for email:', email);
  console.log('Password received:', password);

  // 1. Check for user email in the database
  const user = await User.findOne({ email });

  console.log('Result of User.findOne:', user);

  if (!user) {
    console.log('User not found for email:', email);
    return res.status(400).json({ message: 'Invalid credentials' });
  }

  console.log('User found:', user.username, 'Email:', user.email);
  console.log('Hashed password in DB:', user.password);

  // --- CRITICAL CHANGE FOR LOGIN ---
  // Use the matchPassword method from the User model (defined in user.js)
  // This method internally uses bcrypt.compare to check the password.
  if (await user.matchPassword(password)) { // Call the method on the user object
    console.log('Password comparison successful!');
    res.json({
      _id: user.id,
      username: user.username,
      email: user.email,
      token: generateToken(user._id),
    });
  } else {
    console.log('Password comparison failed for user:', user.email);
    res.status(400).json({ message: 'Invalid credentials' });
  }
};

// @desc    Get current user data
// @route   GET /api/users/me
// @access  Private (requires authentication, will be implemented later)
const getMe = (req, res) => {
  res.status(200).json({ message: 'Get current user placeholder' });
};

// Helper function to Generate JWT (JSON Web Token)
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
};