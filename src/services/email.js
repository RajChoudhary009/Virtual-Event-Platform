const nodemailer = require('nodemailer');

// If SMTP_HOST is set, real SMTP is used. Otherwise emails are only
// serialized as JSON (no network) and logged - good for dev & tests.
const transporter = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  : nodemailer.createTransport({ jsonTransport: true });

async function sendEmail(to, subject, text) {
  const info = await transporter.sendMail({
    from: process.env.MAIL_FROM || 'no-reply@events.local',
    to,
    subject,
    text,
  });
  if (process.env.NODE_ENV !== 'test') console.log(`[email] to=${to} subject="${subject}"`);
  return info;
}

module.exports = { sendEmail };
