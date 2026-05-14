const mongoose = require("mongoose");

// A single item inside the cart
const cartItemSchema = new mongoose.Schema({
  service: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Service", // links to the Service model
    required: true,
  },
  serviceTitle: {
    type: String, // store title here so we don't need to populate every time
    required: true,
  },
  price: {
    type: Number,
    required: true, // snapshot of price at time of adding to cart
  },
  slotDate: {
    type: String, // "YYYY-MM-DD"
    required: true,
  },
  slotTime: {
    type: String, // "HH:MM"
    required: true,
  },
  addedAt: {
    type: Date,
    default: Date.now, // when this item was added
  },
  expiresAt: {
    type: Date, // item slot hold expires at this time
    required: true,
  },
});

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // one cart per user
    },
    items: [cartItemSchema],
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Cart", cartSchema);
