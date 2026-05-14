const mongoose = require("mongoose");

// A single time slot for a service (e.g. 9:00 AM on 2026-05-20)
const slotSchema = new mongoose.Schema({
  date: {
    type: String, // stored as "YYYY-MM-DD" e.g. "2026-05-20"
    required: true,
  },
  time: {
    type: String, // stored as "HH:MM" e.g. "09:00"
    required: true,
  },
  capacity: {
    type: Number,
    required: true,
    min: 0,
  },
  bookedCount: {
    type: Number,
    default: 0, // starts at 0, increases when someone books
  },
});

const serviceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    duration: {
      type: Number, // duration in minutes e.g. 60
      required: true,
    },
    category: {
      type: String,
      required: true,
      // predefined categories
      enum: ["cleaning", "plumbing", "tutoring", "beauty", "other"],
    },
    image: {
      type: String, // image URL
      default: "",
    },
    slots: [slotSchema], // array of available time slots
    isActive: {
      type: Boolean,
      default: true, // can be deactivated by admin
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Service", serviceSchema);
