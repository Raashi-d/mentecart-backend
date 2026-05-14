const Cart = require("../models/Cart");
const Service = require("../models/Service");

// Helper — calculate expiry time from now
// CART_EXPIRY_MINUTES is set in .env (15 mins)
const getExpiryTime = () => {
  const mins = parseInt(process.env.CART_EXPIRY_MINUTES) || 15;
  return new Date(Date.now() + mins * 60 * 1000);
};

// Helper — remove expired items from cart before returning it
// This runs every time we fetch the cart
const removeExpiredItems = async (cart) => {
  const now = new Date();
  const before = cart.items.length;

  // Keep only items that haven't expired yet
  cart.items = cart.items.filter((item) => item.expiresAt > now);

  // Only save if something was actually removed
  if (cart.items.length !== before) {
    await cart.save();
  }
  return cart;
};

// GET cart for the logged in user
const getCart = async (userId) => {
  // Find cart or create empty one if doesn't exist
  let cart = await Cart.findOne({ user: userId }).populate(
    "items.service", // populate = fetch full service data not just the ID
    "title image duration category",
  );

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }

  // Clean expired items before returning
  cart = await removeExpiredItems(cart);

  // Calculate running total
  const total = cart.items.reduce((sum, item) => sum + item.price, 0);

  return { cart, total };
};

// ADD item to cart
const addItem = async (userId, { serviceId, slotDate, slotTime }) => {
  // Check service exists
  const service = await Service.findById(serviceId);
  if (!service || !service.isActive) {
    const error = new Error("Service not found");
    error.statusCode = 404;
    throw error;
  }

  // Find the specific slot inside the service
  const slot = service.slots.find(
    (s) => s.date === slotDate && s.time === slotTime,
  );

  if (!slot) {
    const error = new Error("Slot not found");
    error.statusCode = 404;
    throw error;
  }

  // Check slot still has capacity
  if (slot.bookedCount >= slot.capacity) {
    const error = new Error("This slot is fully booked");
    error.statusCode = 409; // 409 = Conflict
    throw error;
  }

  // Get or create cart for this user
  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }

  // Clean expired items first
  await removeExpiredItems(cart);

  // Prevent duplicate — same service + same slot already in cart
  const duplicate = cart.items.find(
    (item) =>
      item.service.toString() === serviceId &&
      item.slotDate === slotDate &&
      item.slotTime === slotTime,
  );

  if (duplicate) {
    const error = new Error("This service slot is already in your cart");
    error.statusCode = 409;
    throw error;
  }

  // Add the new item
  cart.items.push({
    service: serviceId,
    serviceTitle: service.title,
    price: service.price,
    slotDate,
    slotTime,
    expiresAt: getExpiryTime(), // 15 mins from now
  });

  await cart.save();

  const total = cart.items.reduce((sum, item) => sum + item.price, 0);
  return { cart, total };
};

// UPDATE item — change slot date/time
const updateItem = async (userId, itemId, { slotDate, slotTime }) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) {
    const error = new Error("Cart not found");
    error.statusCode = 404;
    throw error;
  }

  // Find the item inside the cart by its _id
  const item = cart.items.id(itemId);
  if (!item) {
    const error = new Error("Item not found in cart");
    error.statusCode = 404;
    throw error;
  }

  // Verify the new slot exists and has capacity
  const service = await Service.findById(item.service);
  const slot = service.slots.find(
    (s) => s.date === slotDate && s.time === slotTime,
  );

  if (!slot) {
    const error = new Error("Slot not found");
    error.statusCode = 404;
    throw error;
  }

  if (slot.bookedCount >= slot.capacity) {
    const error = new Error("This slot is fully booked");
    error.statusCode = 409;
    throw error;
  }

  // Update the slot and reset the expiry timer
  item.slotDate = slotDate;
  item.slotTime = slotTime;
  item.expiresAt = getExpiryTime(); // reset 15 min timer

  await cart.save();

  const total = cart.items.reduce((sum, item) => sum + item.price, 0);
  return { cart, total };
};

// REMOVE item from cart
const removeItem = async (userId, itemId) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) {
    const error = new Error("Cart not found");
    error.statusCode = 404;
    throw error;
  }

  // pull() removes a subdocument by id from an array
  cart.items.pull({ _id: itemId });
  await cart.save();

  const total = cart.items.reduce((sum, item) => sum + item.price, 0);
  return { cart, total };
};

module.exports = { getCart, addItem, updateItem, removeItem };
