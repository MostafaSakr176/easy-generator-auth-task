export const SESSION_EXPIRED_MESSAGE = 'Your session has expired. Please log in again.';

let expiryNoticeShown = false;

export function claimExpiryNotice(): boolean {
  if (expiryNoticeShown) return false;
  expiryNoticeShown = true;
  return true;
}

export function releaseExpiryNotice(): void {
  expiryNoticeShown = false;
}

export function sessionExpiryMs(token: string): number | null {
  const payload = token.split('.')[1];
  if (!payload) return null;
  try {
    const padded = payload.replace(/-/g, '+').replace(/_/g, '/');
    const parsed: unknown = JSON.parse(atob(padded));
    if (!parsed || typeof parsed !== 'object' || !('exp' in parsed)) return null;
    const exp = (parsed as { exp: unknown }).exp;
    return typeof exp === 'number' && Number.isFinite(exp) ? exp * 1000 : null;
  } catch {
    return null;
  }
}
