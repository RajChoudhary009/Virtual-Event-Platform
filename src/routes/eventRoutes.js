const router = require('express').Router();
const { authenticate, requireRole } = require('../middleware/auth');
const { loadEvent, ownEvent } = require('../middleware/event');
const event = require('../controllers/eventController');
const participant = require('../controllers/participantController');

// All event routes need a logged-in user
router.use(authenticate);

// Event CRUD
router.get('/', event.getEvents);
router.post('/', requireRole('organizer'), event.createEvent);
router.get('/:id', loadEvent, event.getEvent);
router.put('/:id', requireRole('organizer'), loadEvent, ownEvent, event.updateEvent);
router.delete('/:id', requireRole('organizer'), loadEvent, ownEvent, event.deleteEvent);

// Participant management
router.post('/:id/register', loadEvent, participant.registerForEvent);
router.delete('/:id/register', loadEvent, participant.cancelRegistration);
router.get('/:id/participants', requireRole('organizer'), loadEvent, ownEvent, participant.getParticipants);

module.exports = router;
