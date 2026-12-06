import { describe, expect, it } from 'vitest';
import {
  passwordChecks,
  validateEmail,
  validateName,
  validatePassword,
  validateSignInPassword,
} from './validation';

describe('validateEmail', () => {
  it('accepts a normal address and ignores surrounding spaces', () => {
    expect(validateEmail(' Ada@Example.com ')).toBeNull();
  });

  it('rejects a missing or malformed address', () => {
    expect(validateEmail('   ')).toMatch(/required/i);
    expect(validateEmail('ada')).toMatch(/valid/i);
  });
});

describe('validateName', () => {
  it('requires 3 characters after trimming', () => {
    expect(validateName('  Al ')).toMatch(/3/);
    expect(validateName(' Ann ')).toBeNull();
  });
});

describe('validatePassword', () => {
  it('accepts a password that meets every rule', () => {
    expect(validatePassword('Password1!')).toBeNull();
  });

  it('rejects each missing rule', () => {
    expect(validatePassword('short1!')).toMatch(/requirements/i);
    expect(passwordChecks('12345678!').find((check) => check.id === 'letter')?.met).toBe(false);
    expect(passwordChecks('Abcdefgh!').find((check) => check.id === 'number')?.met).toBe(false);
    expect(passwordChecks('Abcdefgh1').find((check) => check.id === 'special')?.met).toBe(false);
    expect(passwordChecks('Abc1!').find((check) => check.id === 'length')?.met).toBe(false);
  });

  it('rejects passwords longer than 72 bytes', () => {
    expect(validatePassword(`Password1!${'é'.repeat(40)}`)).toMatch(/long/i);
  });
});

describe('validateSignInPassword', () => {
  it('does not enforce complexity for an existing password', () => {
    expect(validateSignInPassword('short')).toBeNull();
  });

  it('rejects an empty or oversized password', () => {
    expect(validateSignInPassword('')).toMatch(/required/i);
    expect(validateSignInPassword('a'.repeat(73))).toMatch(/long/i);
  });
});
