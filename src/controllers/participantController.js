const Event = require('../models/Event');
const User = require('../models/User');
const { sendEmail } = require('../services/email');
const asyncHandler = require('../utils/asyncHandler');

// POST /events/:id/register
exports.registerForEvent = asyncHandler(async (req, res) => {
  const { event, user } = req;
  if (event.participants.some((p) => String(p) === user.id)) {
    return res.status(409).json({ error: 'Already registered for this event' });
  }
  event.participants.push(user.id);
  await event.save();

  sendEmail(
    user.email,
    `Registered: ${event.title}`,
    `You are registered for "${event.title}" on ${event.date} at ${event.time}.`
  ).catch((e) => console.error('Email failed:', e.message));

  res.status(201).json({ message: 'Registered for event', event });
});

// DELETE /events/:id/register
exports.cancelRegistration = asyncHandler(async (req, res) => {
  const { event, user } = req;
  const before = event.participants.length;
  event.participants = event.participants.filter((p) => String(p) !== user.id);
  if (event.participants.length === before) {
    return res.status(404).json({ error: 'You are not registered for this event' });
  }
  await event.save();
  res.json({ message: 'Registration cancelled' });
});

// GET /events/:id/participants   (organizer of this event only)
exports.getParticipants = asyncHandler(async (req, res) => {
  const users = await User.find({ _id: { $in: req.event.participants } });
  res.json(users.map((u) => u.toPublic()));
});

// GET /me/registrations
exports.myRegistrations = asyncHandler(async (req, res) => {
  res.json(await Event.find({ participants: req.user.id }).sort({ date: 1, time: 1 }));
});
