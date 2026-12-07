const Team = require("../models/Team");

// Get team members
const getMembers = async (req, res) => {
  try {
    const members = await Team.find({
      user: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      members,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Add member
const addMember = async (req, res) => {
  try {
    const { name, email, role } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required",
      });
    }

    const member = await Team.create({
      user: req.user.id,
      name,
      email,
      role,
    });

    res.status(201).json({
      success: true,
      member,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete member
const deleteMember = async (req, res) => {
  try {
    const member = await Team.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Member deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getMembers,
  addMember,
  deleteMember,
};