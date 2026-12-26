import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from '../useAuth';
import { authApi } from '../../api/authApi';
import { setAccessToken, getAccessToken } from '../../api/axiosClient';

vi.mock('../../api/authApi', () => ({
  authApi: { me: vi.fn(), logout: vi.fn(), login: vi.fn() },
}));
vi.mock('../../api/benutzerApi', () => ({
  benutzerApi: { getById: vi.fn() },
}));

const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  setAccessToken(null);
  window.history.pushState({}, '', '/login');
});

describe('useAuth', () => {
  it('throws when used outside an AuthProvider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderHook(() => useAuth())).toThrow(/AuthProvider/);
    spy.mockRestore();
  });

  it('login keeps the token in memory and persists profile + mandantId', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    await act(async () => {
      await result.current.login({
        id: 'u1',
        email: 'a@b.com',
        vorname: 'Ada',
        nachname: 'Lovelace',
        bild: '/b.png',
        mandantId: 'm-1',
        accessToken: 'tok-1',
      });
    });

    expect(getAccessToken()).toBe('tok-1');
    expect(result.current.user).toMatchObject({ id: 'u1', email: 'a@b.com' });
    expect(result.current.user.accessToken).toBeUndefined();
    expect(JSON.parse(localStorage.getItem('user')).accessToken).toBeUndefined();
    expect(localStorage.getItem('mandantId')).toBe('m-1');
  });

  it('login resolves the profile through /auth/me when no id is supplied', async () => {
    authApi.me.mockResolvedValue({
      data: { id: 'u2', vorname: 'Grace', nachname: 'Hopper', bild: '/g.png', mandantId: 'm-2' },
    });
    const { result } = renderHook(() => useAuth(), { wrapper });
    await act(async () => {
      await result.current.login({ email: 'g@h.com' });
    });
    expect(authApi.me).toHaveBeenCalledTimes(1);
    expect(result.current.user).toMatchObject({ id: 'u2' });
  });

  it('logout calls the API and clears user and localStorage', async () => {
    authApi.me.mockResolvedValue({
      data: { id: 'u3', vorname: 'Alan', nachname: 'Turing', bild: '/t.png', mandantId: 'm-3' },
    });
    authApi.logout.mockResolvedValue({});
    const { result } = renderHook(() => useAuth(), { wrapper });
    await act(async () => {
      await result.current.login({ email: 'a@t.com' });
    });
    expect(result.current.user).not.toBeNull();

    await act(async () => {
      await result.current.logout();
    });

    expect(authApi.logout).toHaveBeenCalledTimes(1);
    expect(result.current.user).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
    expect(localStorage.getItem('mandantId')).toBeNull();
  });

  it('validates an existing session via /auth/me on mount', async () => {
    window.history.pushState({}, '', '/');
    authApi.me.mockResolvedValue({
      data: { id: 'u4', email: 'k@l.com', vorname: 'Ken', nachname: 'Thompson', bild: '/k.png', mandantId: 'm-4' },
    });
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(authApi.me).toHaveBeenCalledTimes(1);
    expect(result.current.isAuthenticated).toBe(true);
  });
});
