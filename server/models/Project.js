const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      default: "Development",
    },
    description: {
      type: String,
      default: "",
    },
    progress: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      default: "Planning",
    },
    color: {
      type: String,
      default: "#8b5cf6",
    },
    date: {
      type: String,
      default: "Not set",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Project", projectSchema);