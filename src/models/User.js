const mongoose = require("mongoose");

// Schema = the shape/structure of a User document in MongoDB
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true, // removes extra spaces
    },
    email: {
      type: String,
      required: true,
      unique: true, // no two users with same email
      lowercase: true, // always store as lowercase
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    role: {
      type: String,
      enum: ["user", "admin"], // only these two values allowed
      default: "user",
    },
  },
  {
    timestamps: true, // auto adds createdAt and updatedAt fields
  },
);

// Export so other files can use it
module.exports = mongoose.model("User", userSchema);
