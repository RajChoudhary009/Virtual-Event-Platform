const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { myRegistrations } = require('../controllers/participantController');

router.get('/registrations', authenticate, myRegistrations);

module.exports = router;
