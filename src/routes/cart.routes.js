const express = require("express");
const router = express.Router();
const {
  getCart,
  addItem,
  updateItem,
  removeItem,
} = require("../controllers/cart.controller");
const { protect } = require("../middleware/auth.middleware");

// All cart routes are protected — must be logged in
router.use(protect); // applies protect middleware to ALL routes below

router.get("/", getCart);
router.post("/items", addItem);
router.patch("/items/:itemId", updateItem);
router.delete("/items/:itemId", removeItem);

module.exports = router;
