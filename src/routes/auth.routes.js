const express = require("express");
const router = express.Router();
const {
  signupController,
  loginController,
} = require("../controllers/auth.controller");
const { protect } = require("../middleware/auth.middleware");

// Public routes — no token needed
router.post("/signup", signupController);
router.post("/login", loginController);

// Protected route — token required
router.get("/me", protect, (req, res) => {
  // req.user was attached by the protect middleware
  res.json({ user: req.user });
});

module.exports = router;
