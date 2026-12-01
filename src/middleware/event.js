const mongoose = require('mongoose');
const Event = require('../models/Event');
const asyncHandler = require('../utils/asyncHandler');

// Validates :id, loads the event into req.event (404 if invalid or missing)
const loadEvent = asyncHandler(async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ error: 'Event not found' });
  }
  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).json({ error: 'Event not found' });
  req.event = event;
  next();
});

// Only the organizer who created the event may continue
const ownEvent = (req, res, next) =>
  String(req.event.organizer) === req.user.id
    ? next()
    : res.status(403).json({ error: 'You can only modify your own events' });

module.exports = { loadEvent, ownEvent };
