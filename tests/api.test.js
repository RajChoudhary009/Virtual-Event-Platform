const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const { connectDB, disconnectDB } = require('../src/config/db');

let mongod;

beforeAll(async () => {
  // Use MONGO_URI_TEST (e.g. local MongoDB) if provided, else a temporary in-memory MongoDB
  const uri = process.env.MONGO_URI_TEST || (mongod = await MongoMemoryServer.create()).getUri();
  await connectDB(uri);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDB();
  if (mongod) await mongod.stop();
});

const signup = (role, email) =>
  request(app).post('/register').send({ name: role, email, password: 'secret123', role });
const login = async (email) =>
  (await request(app).post('/login').send({ email, password: 'secret123' })).body.token;
const auth = (t) => ({ Authorization: `Bearer ${t}` });
const eventBody = { title: 'Node Meetup', description: 'Talks', date: '2030-01-15', time: '18:30' };

let org, att;
beforeEach(async () => {
  await Promise.all(Object.values(mongoose.connection.collections).map((c) => c.deleteMany({})));
  await signup('organizer', 'org@test.com');
  await signup('attendee', 'att@test.com');
  org = await login('org@test.com');
  att = await login('att@test.com');
});

describe('auth', () => {
  test('register stores hashed password and rejects duplicates', async () => {
    const user = await mongoose.model('User').findOne({ email: 'att@test.com' });
    expect(user.passwordHash).not.toBe('secret123');
    const dup = await signup('attendee', 'att@test.com');
    expect(dup.status).toBe(409);
  });
  test('register validates input', async () => {
    const r = await request(app).post('/register').send({ email: 'x@y.com' });
    expect(r.status).toBe(400);
  });
  test('login success and failure', async () => {
    expect(org).toBeTruthy();
    const bad = await request(app).post('/login').send({ email: 'org@test.com', password: 'wrong' });
    expect(bad.status).toBe(401);
  });
  test('protected route needs token', async () => {
    expect((await request(app).get('/events')).status).toBe(401);
  });
});

describe('events', () => {
  test('organizer can create, update, delete', async () => {
    const c = await request(app).post('/events').set(auth(org)).send(eventBody);
    expect(c.status).toBe(201);
    const id = c.body._id;
    const u = await request(app).put(`/events/${id}`).set(auth(org)).send({ time: '19:00' });
    expect(u.status).toBe(200);
    expect(u.body.time).toBe('19:00');
    const d = await request(app).delete(`/events/${id}`).set(auth(org));
    expect(d.status).toBe(200);
    expect((await request(app).get('/events').set(auth(org))).body).toHaveLength(0);
  });
  test('attendee cannot create events', async () => {
    const r = await request(app).post('/events').set(auth(att)).send(eventBody);
    expect(r.status).toBe(403);
  });
  test('invalid date rejected', async () => {
    const r = await request(app).post('/events').set(auth(org)).send({ ...eventBody, date: 'bad' });
    expect(r.status).toBe(400);
  });
  test('another organizer cannot edit my event', async () => {
    const id = (await request(app).post('/events').set(auth(org)).send(eventBody)).body._id;
    await signup('organizer', 'org2@test.com');
    const org2 = await login('org2@test.com');
    const r = await request(app).put(`/events/${id}`).set(auth(org2)).send({ title: 'Hack' });
    expect(r.status).toBe(403);
  });
  test('unknown or malformed event id returns 404', async () => {
    expect((await request(app).get('/events/nope').set(auth(org))).status).toBe(404);
    const missing = new mongoose.Types.ObjectId().toString();
    expect((await request(app).get(`/events/${missing}`).set(auth(org))).status).toBe(404);
  });
});

describe('participants', () => {
  let id;
  beforeEach(async () => {
    id = (await request(app).post('/events').set(auth(org)).send(eventBody)).body._id;
  });
  test('attendee registers, sees registration, cannot double register', async () => {
    const r = await request(app).post(`/events/${id}/register`).set(auth(att));
    expect(r.status).toBe(201);
    const mine = await request(app).get('/me/registrations').set(auth(att));
    expect(mine.body).toHaveLength(1);
    const again = await request(app).post(`/events/${id}/register`).set(auth(att));
    expect(again.status).toBe(409);
  });
  test('attendee can cancel registration', async () => {
    await request(app).post(`/events/${id}/register`).set(auth(att));
    const r = await request(app).delete(`/events/${id}/register`).set(auth(att));
    expect(r.status).toBe(200);
    expect((await request(app).get('/me/registrations').set(auth(att))).body).toHaveLength(0);
  });
  test('organizer sees participant list', async () => {
    await request(app).post(`/events/${id}/register`).set(auth(att));
    const r = await request(app).get(`/events/${id}/participants`).set(auth(org));
    expect(r.body[0].email).toBe('att@test.com');
  });
});
