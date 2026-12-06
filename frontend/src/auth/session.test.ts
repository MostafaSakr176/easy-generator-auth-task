import { describe, expect, it } from 'vitest';
import { sessionExpiryMs } from './session';

function tokenWith(payload: unknown): string {
  const body = btoa(JSON.stringify(payload)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  return `header.${body}.sig`;
}

describe('sessionExpiryMs', () => {
  it('reads the token expiry in milliseconds', () => {
    expect(sessionExpiryMs(tokenWith({ exp: 1_700_000_000 }))).toBe(1_700_000_000_000);
  });

  it('returns null when the token has no expiry', () => {
    expect(sessionExpiryMs('not-a-token')).toBeNull();
    expect(sessionExpiryMs(tokenWith({ sub: 'user' }))).toBeNull();
  });
});
