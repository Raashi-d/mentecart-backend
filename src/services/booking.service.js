const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Cart = require("../models/Cart");
const Service = require("../models/Service");

// CHECKOUT — convert cart items into bookings
const checkout = async (userId) => {
  // Get the user's cart
  const cart = await Cart.findOne({ user: userId });

  if (!cart || cart.items.length === 0) {
    const error = new Error("Your cart is empty");
    error.statusCode = 400;
    throw error;
  }

  // Remove expired items first
  const now = new Date();
  cart.items = cart.items.filter((item) => item.expiresAt > now);

  if (cart.items.length === 0) {
    const error = new Error(
      "All cart items have expired. Please add services again",
    );
    error.statusCode = 400;
    throw error;
  }

  // Check daily booking limit for this user
  // MAX_BOOKINGS_PER_DAY is set in .env (default 3)
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0); // start of today

  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999); // end of today

  const todayBookingsCount = await Booking.countDocuments({
    user: userId,
    createdAt: { $gte: todayStart, $lte: todayEnd },
    status: { $nin: ["cancelled", "failed"] }, // don't count cancelled/failed
  });

  const maxPerDay = parseInt(process.env.MAX_BOOKINGS_PER_DAY) || 3;

  if (todayBookingsCount + cart.items.length > maxPerDay) {
    const error = new Error(
      `You can only make ${maxPerDay} bookings per day. You have ${todayBookingsCount} already today.`,
    );
    error.statusCode = 409;
    throw error;
  }

  const createdBookings = [];

  // Process each cart item one by one
  for (const item of cart.items) {
    // ATOMIC capacity check + decrement
    // This is the key part that prevents overbooking
    // findOneAndUpdate with a filter on remaining capacity
    // If two users try to book the same slot at the same time,
    // only one will succeed because of the capacity filter
    const updatedService = await Service.findOneAndUpdate(
      {
        _id: item.service,
        // This filter ensures we only update if capacity is still available
        "slots.date": item.slotDate,
        "slots.time": item.slotTime,
        $expr: {
          $lt: [
            {
              $let: {
                vars: {
                  slot: {
                    $arrayElemAt: [
                      {
                        $filter: {
                          input: "$slots",
                          cond: {
                            $and: [
                              { $eq: ["$$this.date", item.slotDate] },
                              { $eq: ["$$this.time", item.slotTime] },
                            ],
                          },
                        },
                      },
                      0,
                    ],
                  },
                },
                in: "$$slot.bookedCount",
              },
            },
            {
              $let: {
                vars: {
                  slot: {
                    $arrayElemAt: [
                      {
                        $filter: {
                          input: "$slots",
                          cond: {
                            $and: [
                              { $eq: ["$$this.date", item.slotDate] },
                              { $eq: ["$$this.time", item.slotTime] },
                            ],
                          },
                        },
                      },
                      0,
                    ],
                  },
                },
                in: "$$slot.capacity",
              },
            },
          ],
        },
      },
      {
        // Increment bookedCount for the matching slot
        $inc: { "slots.$[slot].bookedCount": 1 },
      },
      {
        // arrayFilters tells MongoDB which slot to update
        arrayFilters: [
          { "slot.date": item.slotDate, "slot.time": item.slotTime },
        ],
        new: true, // return updated document
      },
    );

    // If updatedService is null, the atomic update failed
    // meaning the slot was full (race condition caught!)
    if (!updatedService) {
      const error = new Error(
        `Sorry, the slot ${item.slotDate} at ${item.slotTime} for "${item.serviceTitle}" just got fully booked`,
      );
      error.statusCode = 409;
      throw error;
    }

    // Calculate cancellation cutoff — 2 hours before the slot
    const slotDateTime = new Date(`${item.slotDate}T${item.slotTime}:00`);
    const cancellationCutoff = new Date(
      slotDateTime.getTime() - 2 * 60 * 60 * 1000,
    );

    // Create the booking — goes straight to confirmed (cash/pay_on_arrival)
    const booking = await Booking.create({
      user: userId,
      service: item.service,
      serviceTitle: item.serviceTitle,
      price: item.price,
      slotDate: item.slotDate,
      slotTime: item.slotTime,
      status: "confirmed", // cash booking = immediately confirmed
      paymentMethod: "cash",
      paymentStatus: "unpaid",
      cancellationCutoff,
      statusHistory: [
        { status: "pending", note: "Booking created" },
        { status: "confirmed", note: "Confirmed - cash payment on arrival" },
      ],
    });

    createdBookings.push(booking);
  }

  // Clear the cart after successful checkout
  cart.items = [];
  await cart.save();

  return createdBookings;
};

// GET all bookings for a user
const getUserBookings = async (userId) => {
  const bookings = await Booking.find({ user: userId })
    .sort({ createdAt: -1 }) // newest first
    .populate("service", "title image category");

  return bookings;
};

// GET single booking detail
const getBookingById = async (userId, bookingId) => {
  const booking = await Booking.findOne({
    _id: bookingId,
    user: userId, // ensure user can only see their own bookings
  }).populate("service", "title image category duration");

  if (!booking) {
    const error = new Error("Booking not found");
    error.statusCode = 404;
    throw error;
  }

  return booking;
};

// CANCEL a booking
const cancelBooking = async (userId, bookingId) => {
  const booking = await Booking.findOne({ _id: bookingId, user: userId });

  if (!booking) {
    const error = new Error("Booking not found");
    error.statusCode = 404;
    throw error;
  }

  // Guard status transition — can only cancel confirmed bookings
  if (!["pending", "confirmed"].includes(booking.status)) {
    const error = new Error(
      `Cannot cancel a booking with status "${booking.status}"`,
    );
    error.statusCode = 400;
    throw error;
  }

  // Check cancellation cutoff time
  if (new Date() > booking.cancellationCutoff) {
    const error = new Error(
      "Cancellation window has passed. Cannot cancel within 2 hours of the slot",
    );
    error.statusCode = 400;
    throw error;
  }

  // Release the capacity back to the slot pool
  await Service.updateOne(
    { _id: booking.service },
    {
      $inc: { "slots.$[slot].bookedCount": -1 }, // decrement by 1
    },
    {
      arrayFilters: [
        { "slot.date": booking.slotDate, "slot.time": booking.slotTime },
      ],
    },
  );

  // Update booking status with audit log
  booking.status = "cancelled";
  booking.statusHistory.push({
    status: "cancelled",
    note: "Cancelled by user",
    changedAt: new Date(),
  });

  await booking.save();

  return booking;
};

module.exports = { checkout, getUserBookings, getBookingById, cancelBooking };
