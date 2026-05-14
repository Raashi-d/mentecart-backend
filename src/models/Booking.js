const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
    // Snapshot of service details at booking time
    // We store these separately because service details might change later
    serviceTitle: { type: String, required: true },
    price: { type: Number, required: true },
    slotDate: { type: String, required: true }, // "YYYY-MM-DD"
    slotTime: { type: String, required: true }, // "HH:MM"

    // Status lifecycle
    // pending → confirmed → completed
    // pending → failed
    // confirmed → cancelled
    status: {
      type: String,
      enum: ["pending", "confirmed", "completed", "cancelled", "failed"],
      default: "pending",
    },

    paymentMethod: {
      type: String,
      enum: ["cash", "pay_on_arrival"],
      default: "cash",
    },
    paymentStatus: {
      type: String,
      enum: ["unpaid", "paid", "refunded"],
      default: "unpaid",
    },

    // Audit log — tracks every status change with timestamp
    statusHistory: [
      {
        status: String,
        changedAt: { type: Date, default: Date.now },
        note: String, // optional reason e.g. "cancelled by user"
      },
    ],

    // Cancellation cutoff — user can't cancel after this time
    cancellationCutoff: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Booking", bookingSchema);
