const express = require("express");
const router = express.Router();
const {
  getServices,
  getServiceById,
} = require("../controllers/service.controller");

// Public routes — anyone can browse services, no login needed
router.get("/", getServices);
router.get("/:id", getServiceById);

module.exports = router;
