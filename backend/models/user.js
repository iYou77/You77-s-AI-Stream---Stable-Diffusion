const mongoose = require('mongoose');
const bcrypt = require('bcryptjs'); // We'll install this next for password hashing

const UserSchema = mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt fields automatically
  }
);

// --- Password Hashing Middleware ---
// This will run BEFORE a user document is saved
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) { // Only hash if password field is new or modified
    next();
  }

  const salt = await bcrypt.genSalt(10); // Generate a salt
  this.password = await bcrypt.hash(this.password, salt); // Hash the password
});

// --- Method to compare passwords ---
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password); // Compare entered with hashed password
};

const User = mongoose.model('User', UserSchema);

module.exports = User;