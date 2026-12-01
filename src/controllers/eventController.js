const Event = require('../models/Event');
const asyncHandler = require('../utils/asyncHandler');
const { isValidDate, isValidTime } = require('../utils/validators');

// GET /events
exports.getEvents = asyncHandler(async (req, res) => {
  res.json(await Event.find().sort({ date: 1, time: 1 }));
});

// GET /events/:id   (req.event set by loadEvent)
exports.getEvent = (req, res) => res.json(req.event);

// POST /events
exports.createEvent = asyncHandler(async (req, res) => {
  const { title, description, date, time } = req.body || {};
  if (!title || !description || !date || !time) {
    return res.status(400).json({ error: 'title, description, date and time are required' });
  }
  if (!isValidDate(date)) return res.status(400).json({ error: 'date must be YYYY-MM-DD' });
  if (!isValidTime(time)) return res.status(400).json({ error: 'time must be HH:mm (24h)' });

  const event = await Event.create({ title, description, date, time, organizer: req.user.id });
  res.status(201).json(event);
});

// PUT /events/:id
exports.updateEvent = asyncHandler(async (req, res) => {
  const { title, description, date, time } = req.body || {};
  if (date !== undefined && !isValidDate(date)) {
    return res.status(400).json({ error: 'date must be YYYY-MM-DD' });
  }
  if (time !== undefined && !isValidTime(time)) {
    return res.status(400).json({ error: 'time must be HH:mm (24h)' });
  }

  if (title !== undefined) req.event.title = title;
  if (description !== undefined) req.event.description = description;
  if (date !== undefined) req.event.date = date;
  if (time !== undefined) req.event.time = time;
  await req.event.save();
  res.json(req.event);
});

// DELETE /events/:id
exports.deleteEvent = asyncHandler(async (req, res) => {
  await req.event.deleteOne();
  res.json({ message: 'Event deleted' });
});
