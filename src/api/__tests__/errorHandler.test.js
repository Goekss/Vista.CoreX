import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ApiError, parseApiError, handleApiError } from '../errorHandler';

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('ApiError', () => {
  it('hasFieldError reports whether a field error exists', () => {
    const err = new ApiError(400, 'bad', { email: 'invalid' });
    expect(err.hasFieldError('email')).toBe(true);
    expect(err.hasFieldError('name')).toBe(false);
  });

  it('getFieldError returns a string, first array item, or null', () => {
    const err = new ApiError(400, 'bad', { email: 'invalid', name: ['first', 'second'] });
    expect(err.getFieldError('email')).toBe('invalid');
    expect(err.getFieldError('name')).toBe('first');
    expect(err.getFieldError('missing')).toBeNull();
  });

  it('isValidationError is true only for 400 and 422', () => {
    expect(new ApiError(400, 'x').isValidationError()).toBe(true);
    expect(new ApiError(422, 'x').isValidationError()).toBe(true);
    expect(new ApiError(500, 'x').isValidationError()).toBe(false);
  });

  it('exposes status helper methods', () => {
    expect(new ApiError(401, 'x').isUnauthorized()).toBe(true);
    expect(new ApiError(403, 'x').isForbidden()).toBe(true);
    expect(new ApiError(404, 'x').isNotFound()).toBe(true);
    expect(new ApiError(503, 'x').isServerError()).toBe(true);
    expect(new ApiError(400, 'x').isServerError()).toBe(false);
  });

  it('getLocalizedMessage returns a non-generic backend message unchanged', () => {
    const t = vi.fn((key) => key);
    const err = new ApiError(400, 'E-Mail bereits vergeben');
    expect(err.getLocalizedMessage(t)).toBe('E-Mail bereits vergeben');
    expect(t).not.toHaveBeenCalled();
  });

  it('getLocalizedMessage maps a generic message to a translation key by status', () => {
    const t = vi.fn((key) => `tr:${key}`);
    const err = new ApiError(404, 'Kaynak bulunamadı');
    expect(err.getLocalizedMessage(t)).toBe('tr:errors.notFound');
  });
});

describe('parseApiError / handleApiError', () => {
  it('maps a network error with no response to status 0', () => {
    const result = parseApiError({ message: 'Network Error', config: {} });
    expect(result).toBeInstanceOf(ApiError);
    expect(result.status).toBe(0);
  });

  it('extracts the message from message/nachricht/title and keeps field errors', () => {
    const a = parseApiError({ response: { status: 400, data: { message: 'msg' } }, config: {} });
    expect(a.message).toBe('msg');
    const b = parseApiError({ response: { status: 400, data: { nachricht: 'nach' } }, config: {} });
    expect(b.message).toBe('nach');
    const c = parseApiError({ response: { status: 400, data: { title: 'ttl' } }, config: {} });
    expect(c.message).toBe('ttl');
    const d = parseApiError({ response: { status: 422, data: { errors: { email: ['bad'] } } }, config: {} });
    expect(d.fieldErrors).toEqual({ email: ['bad'] });
  });

  it('uses the first field error, status fallback, and wraps non-Axios errors', () => {
    const noMsg = parseApiError({ response: { status: 422, data: { fehler: { a: 'birincil' } } }, config: {} });
    expect(noMsg.message).toBe('birincil');

    const fallback = parseApiError({ response: { status: 409, data: {} }, config: {} });
    expect(fallback.message).toBe('Çakışma: Kaynak zaten mevcut');

    const wrapped = handleApiError(new Error('boom'));
    expect(wrapped).toBeInstanceOf(ApiError);
    expect(wrapped.status).toBe(0);
  });
});
