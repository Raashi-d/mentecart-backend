const express = require("express");
const router = express.Router();
const {
  checkoutController,
  getUserBookings,
  getBookingById,
  cancelBooking,
} = require("../controllers/booking.controller");
const { protect } = require("../middleware/auth.middleware");

// All booking routes are protected
router.use(protect);

router.post("/checkout", checkoutController);
router.get("/", getUserBookings);
router.get("/:id", getBookingById);
router.post("/:id/cancel", cancelBooking);

module.exports = router;
