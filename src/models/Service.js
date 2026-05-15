const mongoose = require("mongoose");

// A single time slot for a service 
const slotSchema = new mongoose.Schema({
  date: {
    type: String, // stored as "YYYY-MM-DD" 
    required: true,
  },
  time: {
    type: String, // stored as "HH:MM"
    required: true,
  },
  capacity: {
    type: Number,
    required: true,
    min: 0,
  },
  bookedCount: {
    type: Number,
    default: 0,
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
      type: Number, 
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
    slots: [slotSchema],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Service", serviceSchema);
