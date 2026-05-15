const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Generates a signed JWT token for a user
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId }, 
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN },
  );
};

// SIGNUP — create a new user
const signup = async ({ name, email, password }) => {
  // Check if email already taken
  const existing = await User.findOne({ email });
  if (existing) {
    const error = new Error("Email already in use");
    error.statusCode = 409; // 409 = Conflict
    throw error;
  }

  // Hash the password 
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create and save the user
  const user = await User.create({ name, email, password: hashedPassword });

  // Return token + basic user info 
  return {
    token: generateToken(user._id),
    user: { id: user._id, name: user.name, email: user.email },
  };
};

// LOGIN — check credentials and return token
const login = async ({ email, password }) => {
  // Find user by email
  const user = await User.findOne({ email });
  if (!user) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401; // 401 = Unauthorized
    throw error;
  }

  // Compare entered password with stored hashed password
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  return {
    token: generateToken(user._id),
    user: { id: user._id, name: user.name, email: user.email },
  };
};

module.exports = { signup, login };
