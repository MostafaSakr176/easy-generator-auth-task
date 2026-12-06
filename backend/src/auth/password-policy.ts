export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_BYTES = 72;

const LETTER = /[A-Za-z]/;
const NUMBER = /\d/;
const SPECIAL = /[^A-Za-z0-9]/;

export function utf8Length(value: string): number {
  return new TextEncoder().encode(value).length;
}

/**
 * bcrypt only hashes the first 72 bytes and would otherwise accept a longer
 * password as if the extra bytes were not there. Reject those inputs instead.
 */
export function getPasswordErrors(password: unknown): string[] {
  if (typeof password !== 'string') return ['Password must be a string'];

  const errors: string[] = [];
  if (password.length < PASSWORD_MIN_LENGTH) errors.push('Password must be at least 8 characters');
  if (utf8Length(password) > PASSWORD_MAX_BYTES) errors.push('Password must be at most 72 bytes');
  if (!LETTER.test(password)) errors.push('Password must include at least one letter');
  if (!NUMBER.test(password)) errors.push('Password must include at least one number');
  if (!SPECIAL.test(password)) errors.push('Password must include at least one special character');
  return errors;
}
