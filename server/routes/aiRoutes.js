const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const {
  generateAIResponse,
} = require("../controllers/aiController");

router.post("/generate", authMiddleware, generateAIResponse);

module.exports = router;