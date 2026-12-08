import { randomUUID } from 'node:crypto';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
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

  it('caches hashed assets and photos, rechecks index.html and allows framing only by itself', async () => {
    // Маленький зібраний клієнт у тимчасовій папці і два фото в тестовій папці завантажень
    const dist = await mkdtemp(path.join(os.tmpdir(), 'cookbook-dist-'));
    await mkdir(path.join(dist, 'assets'));
    await writeFile(path.join(dist, 'index.html'), '<div id="root"></div>');
    await writeFile(path.join(dist, 'assets', 'app-B7a2kQ9x.js'), 'export {};');
    const photo = `${randomUUID()}.jpg`;
    const seedDir = path.join(env.uploadDir, 'seed');
    await mkdir(seedDir, { recursive: true });
    await writeFile(path.join(env.uploadDir, photo), 'jpg');
    await writeFile(path.join(seedDir, 'borshch-ukrainskyi.jpg'), 'jpg');
    const client = request(createApp({ clientDist: dist, serveClient: true }));

    try {
      const cacheOf = async (url) => (await client.get(url)).headers['cache-control'];
      expect(await cacheOf('/assets/app-B7a2kQ9x.js')).toBe('public, max-age=31536000, immutable');
      expect(await cacheOf('/recipes/borshch')).toBe('no-cache');
      expect(await cacheOf(`/uploads/${photo}`)).toBe('public, max-age=31536000, immutable');
      expect(await cacheOf('/uploads/seed/borshch-ukrainskyi.jpg')).toBe('public, max-age=86400');

      const home = await client.get('/');
      expect(home.headers['cache-control']).toBe('no-cache');
      expect(home.headers['x-frame-options']).toBe('SAMEORIGIN');
      expect(home.headers['content-security-policy']).toMatch(
        /(?:^|;)frame-ancestors 'self'(?:;|$)/,
      );
    } finally {
      await rm(dist, { recursive: true, force: true });
      await rm(path.join(env.uploadDir, photo), { force: true });
      await rm(seedDir, { recursive: true, force: true });
    }
  });
});
