require('dotenv').config(); // Load environment variables from .env

const express = require('express');
const cors = require('cors'); // Used for cross-origin resource sharing
const connectDB = require('./config/db'); // Import the MongoDB connection function
const userRoutes = require('./routes/userRoutes'); // Import user-related routes
const imageRoutes = require('./routes/imageRoutes'); // Import image-related routes

const app = express();
const PORT = process.env.PORT || 5000; // Get port from .env or use 5000

// Connect to MongoDB
connectDB();

// Middleware: These process incoming request bodies
app.use(cors()); // Enable CORS for all routes
app.use(express.json()); // Parse JSON request bodies
app.use(express.urlencoded({ extended: false })); // Parse URL-encoded request bodies

// --- API Routes ---
// Basic test route to check if the server is running
app.get('/', (req, res) => {
  res.send('Backend server is running!');
});

// Use the imported route files for specific API paths
app.use('/api/users', userRoutes); // All requests to /api/users go to userRoutes
app.use('/api/images', imageRoutes); // All requests to /api/images go to imageRoutes

// Start the server and listen for incoming requests
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});