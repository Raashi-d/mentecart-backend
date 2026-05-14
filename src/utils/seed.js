require("dotenv").config();
const mongoose = require("mongoose");
const Service = require("../models/Service");

// Helper to generate slots for next 7 days
// This creates time slots for each day so users can pick when to book
const generateSlots = () => {
  const slots = [];
  const times = ["09:00", "11:00", "13:00", "15:00", "17:00"];

  for (let i = 1; i <= 7; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i); // tomorrow, day after, etc.
    const dateStr = date.toISOString().split("T")[0]; // "YYYY-MM-DD"

    times.forEach((time) => {
      slots.push({
        date: dateStr,
        time,
        capacity: 3, // max 3 bookings per slot
        bookedCount: 0,
      });
    });
  }
  return slots;
};

const services = [
  {
    title: "Home Deep Cleaning",
    description:
      "Full home deep cleaning service including kitchen, bathrooms, and all rooms.",
    price: 4500,
    duration: 180,
    category: "cleaning",
    image: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400",
    slots: generateSlots(),
  },
  {
    title: "Pipe Repair & Plumbing",
    description:
      "Fix leaking pipes, blocked drains, and all plumbing issues at your home.",
    price: 2500,
    duration: 90,
    category: "plumbing",
    image:
      "https://images.unsplash.com/photo-1676210134188-4c05dd172f89?q=80&w=400",
    slots: generateSlots(),
  },
  {
    title: "Math & Science Tutoring",
    description:
      "One-on-one tutoring for O/L and A/L students. Math, Physics, Chemistry.",
    price: 1500,
    duration: 60,
    category: "tutoring",
    image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400",
    slots: generateSlots(),
  },
  {
    title: "Hair & Makeup",
    description:
      "Professional hair styling and makeup for events, weddings, and daily looks.",
    price: 3500,
    duration: 120,
    category: "beauty",
    image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400",
    slots: generateSlots(),
  },
  {
    title: "Electrical Repairs",
    description:
      "Fix wiring issues, install fixtures, and handle all home electrical work.",
    price: 3000,
    duration: 90,
    category: "other",
    image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400",
    slots: generateSlots(),
  },
];

// Connect to DB, insert services, disconnect
const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    // Clear existing services first so we don't get duplicates
    await Service.deleteMany({});
    console.log("Cleared existing services");

    await Service.insertMany(services);
    console.log("✅ Services seeded successfully!");

    mongoose.disconnect();
  } catch (err) {
    console.error("Seed error:", err);
    process.exit(1);
  }
};

seed();
