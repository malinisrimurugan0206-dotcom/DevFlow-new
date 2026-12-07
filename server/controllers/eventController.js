const Event = require("../models/Event");

// Get all events
const getEvents = async (req, res) => {
  try {
    const events = await Event.find({
      user: req.user.id,
    }).sort({ date: 1, time: 1 });

    res.status(200).json({
      success: true,
      events,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Create event
const createEvent = async (req, res) => {
  try {
    const { title, description, date, time, type } = req.body;

    if (!title || !date || !time) {
      return res.status(400).json({
        success: false,
        message: "Title, date and time are required",
      });
    }

    const event = await Event.create({
      user: req.user.id,
      title,
      description,
      date,
      time,
      type,
    });

    res.status(201).json({
      success: true,
      event,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete event
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getEvents,
  createEvent,
  deleteEvent,
};