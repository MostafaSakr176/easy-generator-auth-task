import type { INestApplication } from '@nestjs/common';
import type { Server } from 'http';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

describe('Auth (e2e)', () => {
  let app!: INestApplication;
  let mongo!: MongoMemoryServer;
  let server!: Server;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    process.env.NODE_ENV = 'test';
    process.env.MONGODB_URI = mongo.getUri('notes_app');
    process.env.JWT_SECRET = 'test-secret-must-be-at-least-32-characters';
    process.env.JWT_EXPIRES_IN = '1h';
    process.env.BCRYPT_ROUNDS = '4';
    process.env.PORT = '3000';
    process.env.CORS_ORIGIN = 'http://localhost:5173';

    const { createApplication } = await import('../app.factory');
    app = await createApplication();
    await app.init();
    server = app.getHttpServer() as Server;
  });

  afterAll(async () => {
    await app?.close();
    await mongo?.stop();
  });

  it('reports health', async () => {
    const response = await request(server).get('/api/health').expect(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('creates an account and rejects invalid sign-up input', async () => {
    const email = `ada-${Date.now()}@example.com`;
    const created = await request(server)
      .post('/api/auth/signup')
      .send({ email, name: 'Ada', password: 'Password1!' })
      .expect(201);

    expect(created.body.user).toEqual({ id: expect.any(String), email, name: 'Ada' });
    expect(created.body.accessToken.split('.')).toHaveLength(3);
    expect(created.body.user.passwordHash).toBeUndefined();
    expect(Object.keys(created.body.user).sort()).toEqual(['email', 'id', 'name']);

    const duplicate = await request(server)
      .post('/api/auth/signup')
      .send({ email, name: 'Ada', password: 'Password1!' })
      .expect(409);
    expect(duplicate.body.message).toBe('An account with this email already exists');

    const invalidEmail = await request(server)
      .post('/api/auth/signup')
      .send({ email: 'not-an-email', name: 'Ada', password: 'Password1!' })
      .expect(400);
    expect(invalidEmail.body.path).toBe('/api/auth/signup');
    expect(JSON.stringify(invalidEmail.body.message)).toContain('Email must be a valid email address');

    const shortName = await request(server)
      .post('/api/auth/signup')
      .send({ email: `short-${Date.now()}@example.com`, name: 'Al', password: 'Password1!' })
      .expect(400);
    expect(JSON.stringify(shortName.body.message)).toContain('Name must be at least 3 characters');

    const weakPassword = await request(server)
      .post('/api/auth/signup')
      .send({ email: `weak-${Date.now()}@example.com`, name: 'Ada', password: 'password' })
      .expect(400);
    expect(JSON.stringify(weakPassword.body.message)).toContain('Password must include at least one number');

    await request(server)
      .post('/api/auth/signup')
      .send({ email: `extra-${Date.now()}@example.com`, name: 'Ada', password: 'Password1!', role: 'admin' })
      .expect(400);
  });

  it('signs in without revealing whether the email exists', async () => {
    const email = `grace-${Date.now()}@example.com`;
    await request(server).post('/api/auth/signup').send({ email, name: 'Grace', password: 'Password1!' }).expect(201);

    const signedIn = await request(server)
      .post('/api/auth/signin')
      .send({ email: email.toUpperCase(), password: 'Password1!' })
      .expect(200);
    expect(signedIn.body.user.email).toBe(email);

    const wrong = await request(server)
      .post('/api/auth/signin')
      .send({ email, password: 'Wrongpass1!' })
      .expect(401);
    const missing = await request(server)
      .post('/api/auth/signin')
      .send({ email: `missing-${Date.now()}@example.com`, password: 'Password1!' })
      .expect(401);

    expect(wrong.body.message).toBe('Invalid email or password');
    expect(missing.body.message).toBe(wrong.body.message);

    await request(server).post('/api/auth/signin').send({ email, password: 'short' }).expect(401);
    await request(server).post('/api/auth/signin').send({ email, password: '' }).expect(400);
  });

  it('requires a valid token for the profile', async () => {
    const email = `linus-${Date.now()}@example.com`;
    const created = await request(server)
      .post('/api/auth/signup')
      .send({ email, name: 'Linus', password: 'Password1!' })
      .expect(201);
    const token = created.body.accessToken as string;

    await request(server).get('/api/auth/me').expect(401);
    await request(server).get('/api/auth/me').set('Authorization', 'Bearer not-a-token').expect(401);

    const me = await request(server).get('/api/auth/me').set('Authorization', `Bearer ${token}`).expect(200);
    expect(me.body).toEqual({ id: created.body.user.id, email, name: 'Linus' });
    expect(me.body.passwordHash).toBeUndefined();
  });

  it('creates, reads, updates, and deletes a note for the signed-in user', async () => {
    const email = `notes-${Date.now()}@example.com`;
    const createdUser = await request(server)
      .post('/api/auth/signup')
      .send({ email, name: 'Nora', password: 'Password1!' })
      .expect(201);
    const token = createdUser.body.accessToken as string;
    const auth = { Authorization: `Bearer ${token}` };

    await request(server).get('/api/notes').expect(401);

    const created = await request(server)
      .post('/api/notes')
      .set(auth)
      .send({ title: 'Grocery list', body: 'Milk and bread' })
      .expect(201);
    expect(created.body).toMatchObject({ title: 'Grocery list', body: 'Milk and bread' });

    const listed = await request(server).get('/api/notes').set(auth).expect(200);
    expect(listed.body).toEqual([expect.objectContaining({ id: created.body.id, title: 'Grocery list' })]);

    const updated = await request(server)
      .patch(`/api/notes/${created.body.id}`)
      .set(auth)
      .send({ body: 'Milk, bread, and coffee' })
      .expect(200);
    expect(updated.body.body).toBe('Milk, bread, and coffee');

    const other = await request(server)
      .post('/api/auth/signup')
      .send({ email: `other-${Date.now()}@example.com`, name: 'Omar', password: 'Password1!' })
      .expect(201);
    await request(server)
      .get(`/api/notes/${created.body.id}`)
      .set('Authorization', `Bearer ${other.body.accessToken}`)
      .expect(404);

    await request(server).delete(`/api/notes/${created.body.id}`).set(auth).expect(204);
    await request(server).get(`/api/notes/${created.body.id}`).set(auth).expect(404);
  });
});
