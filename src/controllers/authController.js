const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendEmail } = require('../services/email');
const { JWT_SECRET } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const { ROLES, isValidEmail } = require('../utils/validators');

// POST /register
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role = 'attendee' } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'name, email and password are required' });
  }
  if (!isValidEmail(email)) return res.status(400).json({ error: 'Invalid email' });
  if (String(password).length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }
  if (!ROLES.includes(role)) {
    return res.status(400).json({ error: `role must be one of ${ROLES.join(', ')}` });
  }
  if (await User.findOne({ email: email.toLowerCase() })) {
    return res.status(409).json({ error: 'Email already registered' });
  }

  const user = await User.create({
    name,
    email,
    role,
    passwordHash: await bcrypt.hash(String(password), 10),
  });

  // Fire-and-forget: email failure must not break registration
  sendEmail(user.email, 'Welcome!', `Hi ${name}, your account was created as ${role}.`).catch((e) =>
    console.error('Email failed:', e.message)
  );

  res.status(201).json({ message: 'User registered', user: user.toPublic() });
});

// POST /login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'email and password are required' });
  }

  const user = await User.findOne({ email: String(email).toLowerCase() });
  const ok = user && (await bcrypt.compare(String(password), user.passwordHash));
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, {
    expiresIn: '1h',
  });
  res.json({ token, user: user.toPublic() });
});
