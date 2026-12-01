const ROLES = ['organizer', 'attendee'];

const isValidEmail = (e) => typeof e === 'string' && /^\S+@\S+\.\S+$/.test(e);
const isValidDate = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d));
const isValidTime = (t) => typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t);

module.exports = { ROLES, isValidEmail, isValidDate, isValidTime };
