import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createTestApp, createUser, resetDb, signedInAs } from './helpers.js';

const app = createTestApp();

const login = (email, password) => request(app).post('/api/auth/login').send({ email, password });

beforeEach(resetDb);

describe('auth', () => {
  it('registers a regular user, sets the token cookie and returns the user on /me', async () => {
    const browser = request.agent(app);
    const res = await browser.post('/api/auth/register').send({
      name: 'Олена Коваль',
      email: 'olena@example.com',
      password: 'borshch2024',
      role: 'ADMIN',
    });

    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({
      email: 'olena@example.com',
      role: 'USER',
      isBlocked: false,
    });
    expect(res.headers['set-cookie']).toEqual([expect.stringMatching(/^token=[^;]+;/)]);
    const me = await browser.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.user).toEqual(res.body.user);
    expect(me.body.user).not.toHaveProperty('passwordHash');
  });

  it('answers /me for a guest and for an invalid token with no user and clears that token', async () => {
    const guest = await request(app).get('/api/auth/me');
    const invalid = await request(app).get('/api/auth/me').set('Cookie', 'token=not-a-jwt');

    expect(guest.status).toBe(200);
    expect(guest.body).toEqual({ user: null });
    expect(guest.headers['set-cookie']).toBeUndefined();
    expect(invalid.status).toBe(200);
    expect(invalid.body).toEqual({ user: null });
    expect(invalid.headers['set-cookie']).toEqual([
      expect.stringMatching(/^token=;.*Expires=Thu, 01 Jan 1970 00:00:00 GMT/),
    ]);
  });

  it('refuses to register an email that is taken in another letter case', async () => {
    await createUser({ email: 'olena@example.com' });

    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Олена', email: 'Olena@Example.COM', password: 'borshch2024' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_TAKEN');
  });

  it('signs in with the right password and sets the token cookie', async () => {
    const user = await createUser();

    const res = await login(user.email, user.password);

    expect(res.status).toBe(200);
    expect(res.body.user).toEqual({
      id: user.id,
      name: user.name,
      email: user.email,
      role: 'USER',
      isBlocked: false,
      createdAt: user.createdAt.toISOString(),
    });
    expect(res.headers['set-cookie']).toEqual([expect.stringMatching(/^token=[^;]+;/)]);
  });

  it('answers a wrong password and an unknown email with the same 401', async () => {
    const user = await createUser();

    const wrongPassword = await login(user.email, 'wrong-password1');
    const unknownEmail = await login('nobody@example.com', user.password);

    expect(wrongPassword.status).toBe(401);
    expect(wrongPassword.body.error).toEqual({
      status: 401,
      code: 'INVALID_CREDENTIALS',
      message: 'Неправильна пошта або пароль',
    });
    expect(unknownEmail.status).toBe(401);
    expect(unknownEmail.body).toEqual(wrongPassword.body);
  });

  it('tells a blocked user about the block only after the right password', async () => {
    const user = await createUser({ isBlocked: true });

    const wrongPassword = await login(user.email, 'wrong-password1');
    const rightPassword = await login(user.email, user.password);

    expect(wrongPassword.body.error.code).toBe('INVALID_CREDENTIALS');
    expect(rightPassword.status).toBe(403);
    expect(rightPassword.body.error.code).toBe('USER_BLOCKED');
    expect(rightPassword.headers['set-cookie']).toBeUndefined();
  });

  it('lets a blocked user sign out and clears the token cookie', async () => {
    const user = await createUser({ isBlocked: true });

    const res = await signedInAs(user).post('/api/auth/logout');

    expect(res.status).toBe(204);
    expect(res.headers['set-cookie']).toEqual([
      expect.stringMatching(/^token=;.*Expires=Thu, 01 Jan 1970 00:00:00 GMT/),
    ]);
  });
});
