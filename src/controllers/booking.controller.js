const bookingService = require("../services/booking.service");

// POST /bookings/checkout
const checkoutController = async (req, res) => {
  try {
    const bookings = await bookingService.checkout(req.user._id);
    res.status(201).json({
      message: "Booking confirmed successfully",
      bookings,
    });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

// GET /bookings
const getUserBookings = async (req, res) => {
  try {
    const bookings = await bookingService.getUserBookings(req.user._id);
    res.status(200).json({ bookings });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

// GET /bookings/:id
const getBookingById = async (req, res) => {
  try {
    const booking = await bookingService.getBookingById(
      req.user._id,
      req.params.id,
    );
    res.status(200).json({ booking });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

// POST /bookings/:id/cancel
const cancelBooking = async (req, res) => {
  try {
    const booking = await bookingService.cancelBooking(
      req.user._id,
      req.params.id,
    );
    res.status(200).json({
      message: "Booking cancelled successfully",
      booking,
    });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

module.exports = {
  checkoutController,
  getUserBookings,
  getBookingById,
  cancelBooking,
};
