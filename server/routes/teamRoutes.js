const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getMembers,
  addMember,
  deleteMember,
} = require("../controllers/teamController");

router.get("/", authMiddleware, getMembers);
router.post("/", authMiddleware, addMember);
router.delete("/:id", authMiddleware, deleteMember);

module.exports = router;