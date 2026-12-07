import { describe, expect, it, vi } from 'vitest';
import { api } from './api.js';

describe('api', () => {
  it('resolves to null when a successful response has an empty body', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 201 })),
    );

    await expect(api.post('/favorites/5')).resolves.toBeNull();
  });
});
