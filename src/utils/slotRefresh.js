const Service = require("../models/Service");

// Generates slots for next 7 days from today
const generateFreshSlots = () => {
  const slots = [];
  const times = ["09:00", "11:00", "13:00", "15:00", "17:00"];

  for (let i = 1; i <= 7; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split("T")[0];

    times.forEach((time) => {
      slots.push({
        date: dateStr,
        time,
        capacity: 3,
        bookedCount: 0,
      });
    });
  }
  return slots;
};

// Runs daily — removes past slots, adds future ones
const refreshSlots = async () => {
  try {
    const today = new Date().toISOString().split("T")[0];
    const services = await Service.find({ isActive: true });

    for (const service of services) {
      // Remove past slots
      service.slots = service.slots.filter((slot) => slot.date >= today);

      // Find what dates we already have
      const existingDates = new Set(service.slots.map((s) => s.date));

      // Add missing future dates
      const times = ["09:00", "11:00", "13:00", "15:00", "17:00"];
      for (let i = 1; i <= 7; i++) {
        const date = new Date();
        date.setDate(date.getDate() + i);
        const dateStr = date.toISOString().split("T")[0];

        // Only add if this date doesn't exist yet
        if (!existingDates.has(dateStr)) {
          times.forEach((time) => {
            service.slots.push({
              date: dateStr,
              time,
              capacity: 3,
              bookedCount: 0,
            });
          });
        }
      }

      await service.save();
    }

    console.log(`Slots refreshed at ${new Date().toISOString()}`);
  } catch (err) {
    console.error("Slot refresh error:", err);
  }
};

module.exports = { refreshSlots };
