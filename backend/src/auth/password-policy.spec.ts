import { getPasswordErrors } from './password-policy';

describe('password policy', () => {
  it('accepts a password that meets every rule', () => {
    expect(getPasswordErrors('Password1!')).toEqual([]);
    expect(getPasswordErrors('correct horse 1')).toEqual([]);
  });

  it('reports each missing rule', () => {
    expect(getPasswordErrors('short1!')).toContain('Password must be at least 8 characters');
    expect(getPasswordErrors('12345678!')).toContain('Password must include at least one letter');
    expect(getPasswordErrors('Abcdefgh!')).toContain('Password must include at least one number');
    expect(getPasswordErrors('Abcdefgh1')).toContain('Password must include at least one special character');
  });

  it('rejects passwords longer than 72 bytes', () => {
    expect(getPasswordErrors(`Password1!${'é'.repeat(40)}`)).toContain('Password must be at most 72 bytes');
    expect(getPasswordErrors(`A1!${'b'.repeat(69)}`)).toEqual([]);
    expect(getPasswordErrors(`A1!${'b'.repeat(70)}`)).toContain('Password must be at most 72 bytes');
  });

  it('rejects non-strings', () => {
    expect(getPasswordErrors(undefined)).toEqual(['Password must be a string']);
  });
});
