import { describe, expect, it } from '@jest/globals';
import { generatePassword } from './generate-password';

describe('generatePassword', () => {
  it('should generate a password with default length of 8 characters', () => {
    const password = generatePassword();
    expect(password).toHaveLength(8);
  });

  it('should generate a password with custom length', () => {
    const customLength = 12;
    const password = generatePassword(customLength);
    expect(password).toHaveLength(customLength);
  });

  it('should contain at least one number', () => {
    const password = generatePassword();
    const hasNumber = /[0-9]/.test(password);
    expect(hasNumber).toBeTruthy();
  });

  it('should contain at least one symbol', () => {
    const password = generatePassword();
    const hasSymbol = /[!@#$%^&*()_+\-=[\]{}|;:'",.<>?/]/.test(password);
    expect(hasSymbol).toBeTruthy();
  });

  it('should contain at least one uppercase letter', () => {
    const password = generatePassword();
    const hasUppercase = /[A-Z]/.test(password);
    expect(hasUppercase).toBeTruthy();
  });

  it('should contain at least one lowercase letter', () => {
    const password = generatePassword();
    const hasLowercase = /[a-z]/.test(password);
    expect(hasLowercase).toBeTruthy();
  });

  it('should be randomly generated', () => {
    const passwords = new Set(
      Array.from({ length: 100 }, () => generatePassword())
    );
    expect(passwords.size).toBeGreaterThan(1);
  });
});
