const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MAX_BYTES = 72;

export interface PasswordCheck {
  id: 'length' | 'letter' | 'number' | 'special';
  label: string;
  met: boolean;
}

export function utf8Length(value: string): number {
  return new TextEncoder().encode(value).length;
}

export function validateEmail(email: string): string | null {
  const value = email.trim();
  if (!value) return 'Email is required.';
  if (value.length > 254) return 'Email must be at most 254 characters.';
  if (!EMAIL_PATTERN.test(value)) return 'Enter a valid email address.';
  return null;
}

export function validateName(name: string): string | null {
  const value = name.trim();
  if (value.length < 3) return 'Name must be at least 3 characters.';
  if (value.length > 80) return 'Name must be at most 80 characters.';
  return null;
}

export function passwordChecks(password: string): PasswordCheck[] {
  return [
    {
      id: 'length',
      label: 'At least 8 characters, at most 72',
      met: password.length >= 8 && utf8Length(password) <= PASSWORD_MAX_BYTES,
    },
    { id: 'letter', label: 'At least one letter', met: /[A-Za-z]/.test(password) },
    { id: 'number', label: 'At least one number', met: /\d/.test(password) },
    {
      id: 'special',
      label: 'At least one special character',
      met: /[^A-Za-z0-9]/.test(password),
    },
  ];
}

export function validatePassword(password: string): string | null {
  if (utf8Length(password) > PASSWORD_MAX_BYTES) return 'Password is too long.';
  if (passwordChecks(password).some((check) => !check.met)) {
    return 'Password does not meet the requirements below.';
  }
  return null;
}

export function validateSignInPassword(password: string): string | null {
  if (!password) return 'Password is required.';
  if (utf8Length(password) > PASSWORD_MAX_BYTES) return 'Password is too long.';
  return null;
}
