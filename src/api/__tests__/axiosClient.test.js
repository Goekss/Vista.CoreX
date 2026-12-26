import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import MockAdapter from 'axios-mock-adapter';
import axiosClient, {
  setAccessToken,
  getAccessToken,
  getMandantIdFromToken,
  getAvatarUrl,
  getOrRefreshToken,
  API_ORIGIN,
} from '../axiosClient';

const b64url = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');
const makeToken = (payload) => `header.${b64url(payload)}.signature`;

const header = (config, name) => {
  const h = config.headers;
  if (!h) return undefined;
  if (typeof h.get === 'function') {
    const value = h.get(name);
    if (value != null) return value;
  }
  return h[name] ?? h[name.toLowerCase()];
};

let mock;

beforeEach(() => {
  mock = new MockAdapter(axiosClient);
  setAccessToken(null);
  localStorage.clear();
  window.history.pushState({}, '', '/');
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  mock.restore();
  vi.unstubAllGlobals();
});

describe('token storage', () => {
  it('stores and clears the access token in memory', () => {
    expect(getAccessToken()).toBeNull();
    setAccessToken('abc');
    expect(getAccessToken()).toBe('abc');
    setAccessToken(null);
    expect(getAccessToken()).toBeNull();
  });
});

describe('getMandantIdFromToken', () => {
  it('returns null when no token is set', () => {
    expect(getMandantIdFromToken()).toBeNull();
  });

  it('extracts MandantId from the supported claim variants', () => {
    setAccessToken(makeToken({ MandantId: 'm-1' }));
    expect(getMandantIdFromToken()).toBe('m-1');
    setAccessToken(makeToken({ mandantId: 'm-2' }));
    expect(getMandantIdFromToken()).toBe('m-2');
    setAccessToken(makeToken({ mandant_id: 'm-3' }));
    expect(getMandantIdFromToken()).toBe('m-3');
  });

  it('returns null for a malformed token', () => {
    setAccessToken('not-a-jwt');
    expect(getMandantIdFromToken()).toBeNull();
  });
});

describe('getAvatarUrl', () => {
  it('returns null when no image is provided', () => {
    expect(getAvatarUrl(null)).toBeNull();
    expect(getAvatarUrl('')).toBeNull();
  });

  it('keeps absolute and data URLs unchanged', () => {
    expect(getAvatarUrl('https://cdn.example.com/a.png')).toBe('https://cdn.example.com/a.png');
    expect(getAvatarUrl('data:image/png;base64,AAA')).toBe('data:image/png;base64,AAA');
  });

  it('builds an absolute URL for relative paths', () => {
    expect(getAvatarUrl('/uploads/a.png')).toBe(`${API_ORIGIN}/uploads/a.png`);
    expect(getAvatarUrl('uploads/a.png')).toBe(`${API_ORIGIN}/uploads/a.png`);
  });
});

describe('request interceptor', () => {
  it('attaches the Authorization header when a token exists', async () => {
    let seen;
    mock.onGet('/ping').reply((config) => { seen = config; return [200, {}]; });
    setAccessToken('tok-123');
    await axiosClient.get('/ping');
    expect(header(seen, 'Authorization')).toBe('Bearer tok-123');
  });

  it('sends the all-zero Mandant header when no token is present', async () => {
    let seen;
    mock.onGet('/ping').reply((config) => { seen = config; return [200, {}]; });
    await axiosClient.get('/ping');
    expect(header(seen, 'X-Mandant-Id')).toBe('00000000-0000-0000-0000-000000000000');
  });

  it('sends the Mandant header resolved from the JWT claim', async () => {
    let seen;
    mock.onGet('/ping').reply((config) => { seen = config; return [200, {}]; });
    setAccessToken(makeToken({ MandantId: 'tenant-9' }));
    await axiosClient.get('/ping');
    expect(header(seen, 'X-Mandant-Id')).toBe('tenant-9');
  });

  it('sets application/json Content-Type for JSON payloads', async () => {
    let seen;
    mock.onPost('/submit').reply((config) => { seen = config; return [200, {}]; });
    await axiosClient.post('/submit', { a: 1 });
    expect(String(header(seen, 'Content-Type'))).toContain('application/json');
  });

  it('does not force a JSON Content-Type for FormData payloads', async () => {
    let seen;
    mock.onPost('/upload').reply((config) => { seen = config; return [200, {}]; });
    const fd = new FormData();
    fd.append('file', 'x');
    await axiosClient.post('/upload', fd);
    expect(String(header(seen, 'Content-Type') || '')).not.toContain('application/json');
  });
});

describe('getOrRefreshToken', () => {
  it('returns the current token without calling fetch', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    setAccessToken('existing');
    await expect(getOrRefreshToken()).resolves.toBe('existing');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('fetches a new token via the refresh endpoint when none is set', async () => {
    const fetchSpy = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ accessToken: 'fresh' }),
    });
    vi.stubGlobal('fetch', fetchSpy);
    await expect(getOrRefreshToken()).resolves.toBe('fresh');
    expect(fetchSpy).toHaveBeenCalled();
    expect(getAccessToken()).toBe('fresh');
  });
});

describe('response interceptor (401 handling)', () => {
  it('performs a silent refresh and retries the request after a 401', async () => {
    mock.onGet('/secure').replyOnce(401, { message: 'expired' });
    mock.onGet('/secure').replyOnce(200, { ok: true });
    mock.onPost('/auth/refresh').reply(200, { accessToken: 'new-token' });
    setAccessToken('old-token');

    const res = await axiosClient.get('/secure');

    expect(res.data).toEqual({ ok: true });
    expect(getAccessToken()).toBe('new-token');
  });

  it('does not attempt a refresh for 401 responses from auth endpoints', async () => {
    const refreshHandler = vi.fn(() => [401, {}]);
    mock.onPost('/auth/login').reply(401, { message: 'bad credentials' });
    mock.onPost('/auth/refresh').reply(refreshHandler);

    await expect(
      axiosClient.post('/auth/login', { email: 'a', passwort: 'b' })
    ).rejects.toBeTruthy();
    expect(refreshHandler).not.toHaveBeenCalled();
  });

  it('clears the session when the silent refresh fails', async () => {
    window.history.pushState({}, '', '/login');
    mock.onGet('/secure').reply(401, { message: 'expired' });
    mock.onPost('/auth/refresh').reply(401, { message: 'no refresh' });
    setAccessToken('old-token');
    localStorage.setItem('user', '{"id":"1"}');

    await expect(axiosClient.get('/secure')).rejects.toBeTruthy();

    expect(getAccessToken()).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
  });
});
