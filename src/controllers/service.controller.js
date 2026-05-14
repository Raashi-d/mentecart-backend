const Service = require("../models/Service");

// GET /services
// Supports: ?category=cleaning  ?search=hair  ?page=1&limit=10
const getServices = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 10 } = req.query;

    // Build filter object dynamically based on what query params were sent
    const filter = { isActive: true };

    if (category) {
      filter.category = category; // exact match on category
    }

    if (search) {
      // 'i' flag = case insensitive search
      filter.title = { $regex: search, $options: "i" };
    }

    // Convert to numbers (query params come in as strings)
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum; // how many to skip for pagination

    // Fetch services — exclude slot details from list view (saves data)
    const services = await Service.find(filter)
      .select("-slots") // don't send slots in list, only in detail
      .skip(skip)
      .limit(limitNum)
      .sort({ createdAt: -1 }); // newest first

    // Total count for pagination info
    const total = await Service.countDocuments(filter);

    res.status(200).json({
      services,
      total,
      page: pageNum,
      hasMore: skip + services.length < total, // are there more pages?
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /services/:id
// Returns full service detail INCLUDING slots
const getServiceById = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service || !service.isActive) {
      return res.status(404).json({ message: "Service not found" });
    }

    // Only return slots that still have available capacity
    // and are in the future
    const today = new Date().toISOString().split("T")[0];
    const availableSlots = service.slots.filter(
      (slot) =>
        slot.date >= today && // future dates only
        slot.bookedCount < slot.capacity, // still has space
    );

    res.status(200).json({
      ...service.toObject(), // spread all service fields
      slots: availableSlots, // replace with filtered slots
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getServices, getServiceById };
