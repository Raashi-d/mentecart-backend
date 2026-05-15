const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./src/routes/auth.routes");
const serviceRoutes = require("./src/routes/service.routes");
const cartRoutes = require("./src/routes/cart.routes");
const bookingRoutes = require("./src/routes/booking.routes");
const { refreshSlots } = require("./src/utils/slotRefresh");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/services", serviceRoutes);
app.use("/cart", cartRoutes);
app.use("/bookings", bookingRoutes);

app.get("/", (req, res) => {
  res.json({ message: "MenteCart API is running" });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");

    // Run slot refresh immediately on server start
    refreshSlots();

    // Then run every 24 hours automatically
    // 24 * 60 * 60 * 1000 = 86400000 milliseconds
    setInterval(refreshSlots, 24 * 60 * 60 * 1000);

    app.listen(process.env.PORT || 8000, () => {
      console.log(`Server running on port ${process.env.PORT || 8000}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });
