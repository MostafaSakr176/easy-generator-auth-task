export const JWT_ISSUER = 'atlas';

const relaxed = process.env.NODE_ENV === 'test';

export const SIGN_UP_THROTTLE = {
  default: { limit: relaxed ? 5_000 : 5, ttl: 60_000 },
};

export const SIGN_IN_THROTTLE = {
  default: { limit: relaxed ? 5_000 : 10, ttl: 60_000 },
};
