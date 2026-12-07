import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createTestApp } from './helpers.js';

const app = createTestApp();

describe('app', () => {
  it('reports a healthy server and database on GET /api/health', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.db).toBe('ok');
    expect(typeof res.body.uptime).toBe('number');
  });

  it('answers an unknown API path with a JSON 404 error', async () => {
    const res = await request(app).get('/api/no-such-path');

    expect(res.status).toBe(404);
    expect(res.body.error).toMatchObject({ status: 404, code: 'NOT_FOUND' });
    expect(res.body.error.message).toEqual(expect.any(String));
  });

  it('answers a malformed JSON body with a 400 INVALID_JSON error', async () => {
    const res = await request(app)
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{"title":');

    expect(res.status).toBe(400);
    expect(res.body.error).toMatchObject({ status: 400, code: 'INVALID_JSON' });
    expect(res.body.error.message).toEqual(expect.any(String));
  });
});
