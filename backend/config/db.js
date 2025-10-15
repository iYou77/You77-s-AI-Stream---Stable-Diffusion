const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Attempt to connect to MongoDB using the URI from environment variables
    const conn = await mongoose.connect(process.env.MONGO_URI);
    // Log success message if connection is established
    console.log(`MongoDB Connected: ${conn.connection.host} ✨`);
  } catch (error) {
    // Log error message if connection fails
    console.error(`Error: ${error.message}`);
    // Exit the Node.js process with a failure code
    process.exit(1);
  }
};

module.exports = connectDB; // Export the connection function