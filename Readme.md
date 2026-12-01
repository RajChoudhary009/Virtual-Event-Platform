# Virtual Event Management Platform (Backend)

Express.js REST API with **MongoDB (Mongoose)**, JWT authentication, bcrypt password hashing
and asynchronous email notifications (Nodemailer).

## Prerequisites
- Node.js 18+
- MongoDB running locally (default `mongodb://127.0.0.1:27017`). You can browse the data in MongoDB Compass
  by connecting to the same URI and opening the `virtual_events` database.

## Setup
```bash
npm install
cp .env.example .env     # (Windows: copy .env.example .env) and edit if needed
npm start                # http://localhost:3000
```

## Tests
```bash
npm test
```
Tests use a temporary in-memory MongoDB (`mongodb-memory-server`, downloads a MongoDB binary on first run),
so your real data is never touched. To run them against a real MongoDB instead:
`MONGO_URI_TEST=mongodb://127.0.0.1:27017/events_test npm test`

## Environment variables
`PORT`, `MONGO_URI`, `JWT_SECRET`, and optional `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`.
Without `SMTP_HOST`, emails are not actually delivered; they are only logged.

## Roles
- `organizer`: create / update / delete **own** events, view participants
- `attendee`: view events, register / cancel registration, view own registrations

## API
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /register | - | `{name,email,password,role}` role = organizer/attendee. Sends welcome email |
| POST | /login | - | returns JWT (1h) |
| GET | /events | JWT | list events |
| GET | /events/:id | JWT | event details |
| POST | /events | Organizer | `{title,description,date(YYYY-MM-DD),time(HH:mm)}` |
| PUT | /events/:id | Organizer (owner) | partial update |
| DELETE | /events/:id | Organizer (owner) | delete event |
| POST | /events/:id/register | JWT | register for event, sends confirmation email |
| DELETE | /events/:id/register | JWT | cancel registration |
| GET | /me/registrations | JWT | my registered events |
| GET | /events/:id/participants | Organizer (owner) | participant list |

Send the token as `Authorization: Bearer <token>`.

## Postman
Import `docs/postman_collection.json` into Postman and run requests 1 to 13 in order
(tokens and event id are saved automatically; base URL is `http://localhost:3000`).

## Structure (MVC)
```
server.js                          server start (calls connectDB)
src/config/db.js                   MongoDB connection (connectDB / disconnectDB)
src/app.js                         express app: mounts routes + error handling
src/models/
  User.js, Event.js                Mongoose schemas
src/controllers/
  authController.js                register, login
  eventController.js               create / read / update / delete events
  participantController.js         register, cancel, participants, my registrations
src/routes/
  authRoutes.js                    /register, /login
  eventRoutes.js                   /events/...
  meRoutes.js                      /me/registrations
src/middleware/
  auth.js                          JWT verification + role check
  event.js                         loadEvent (:id lookup) + ownEvent (ownership)
  errorHandler.js                  404 + central error handler
src/services/email.js              async email sending
src/utils/                         asyncHandler, validators
tests/api.test.js                  Jest + Supertest tests
```

npm init -y
npm install express mongoose bcryptjs jsonwebtoken nodemailer dotenv
npm install --save-dev jest supertest mongodb-memory-server