const cartService = require("../services/cart.service");

// GET /cart
const getCart = async (req, res) => {
  try {
    // req.user comes from the protect middleware (JWT verified)
    const result = await cartService.getCart(req.user._id);
    res.status(200).json(result);
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

// POST /cart/items
const addItem = async (req, res) => {
  try {
    const { serviceId, slotDate, slotTime } = req.body;

    if (!serviceId || !slotDate || !slotTime) {
      return res.status(400).json({
        message: "serviceId, slotDate and slotTime are required",
      });
    }

    const result = await cartService.addItem(req.user._id, {
      serviceId,
      slotDate,
      slotTime,
    });

    res.status(201).json(result);
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

// PATCH /cart/items/:itemId
const updateItem = async (req, res) => {
  try {
    const { slotDate, slotTime } = req.body;

    if (!slotDate || !slotTime) {
      return res
        .status(400)
        .json({ message: "slotDate and slotTime are required" });
    }

    const result = await cartService.updateItem(
      req.user._id,
      req.params.itemId,
      { slotDate, slotTime },
    );

    res.status(200).json(result);
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

// DELETE /cart/items/:itemId
const removeItem = async (req, res) => {
  try {
    const result = await cartService.removeItem(
      req.user._id,
      req.params.itemId,
    );
    res.status(200).json(result);
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

module.exports = { getCart, addItem, updateItem, removeItem };
