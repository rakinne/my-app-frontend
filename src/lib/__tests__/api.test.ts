import { apiFetch } from '../api';
import { API_URL } from '../config';
import type { Mock } from 'vitest';

describe('apiFetch', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = vi.fn() as unknown as typeof fetch;
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('sends authenticated requests with merged headers', async () => {
    const responseBody = { ok: true };
    (global.fetch as Mock).mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue(responseBody),
      text: vi.fn(),
    });

    const result = await apiFetch('/balance', {
      method: 'GET',
      token: 'token-123',
      headers: {
        'X-Test': 'true',
      },
    });

    expect(global.fetch).toHaveBeenCalledWith(
      `${API_URL}/balance`,
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({
          Authorization: 'Bearer token-123',
          'Content-Type': 'application/json',
          'X-Test': 'true',
        }),
      }),
    );
    expect(result).toEqual(responseBody);
  });

  it('throws with backend error text when response not ok', async () => {
    (global.fetch as Mock).mockResolvedValue({
      ok: false,
      text: vi.fn().mockResolvedValue('Unauthorized'),
    });

    await expect(apiFetch('/balance')).rejects.toThrow('Unauthorized');
  });
});

