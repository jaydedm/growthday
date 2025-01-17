import { transformReferralCode } from './referral-code';

describe('transformReferralCode', () => {
  it('should return null for an empty string', () => {
    expect(transformReferralCode('')).toBeNull();
  });

  it('should return null for a null input', () => {
    expect(transformReferralCode(null)).toBeNull();
  });

  it('should return null for an undefined input', () => {
    expect(transformReferralCode(undefined)).toBeNull();
  });

  it('should handle numeric input and convert it to a string', () => {
    expect(transformReferralCode(12345)).toBe('12345');
  });

  it('should clean invalid characters from a plain referral code', () => {
    expect(transformReferralCode('referral@code!')).toBe('referralcode');
  });

  it('should extract and clean the referral code from a URL', () => {
    expect(
      transformReferralCode('https://www.example.com/?via=referral-code')
    ).toBe('referral-code');
  });

  it('should handle additional query parameters in the URL', () => {
    expect(
      transformReferralCode(
        'https://www.example.com/?via=referral-code&other=param'
      )
    ).toBe('referral-code');
  });

  it('should return an empty string if the referral code only contains invalid characters', () => {
    expect(transformReferralCode('https://www.example.com/?via=@#$%^')).toBe(
      ''
    );
  });

  it('should handle uppercase letters and convert them to lowercase', () => {
    expect(
      transformReferralCode('https://www.example.com/?via=REFERRAL-CODE')
    ).toBe('referral-code');
  });

  it('should trim leading and trailing spaces', () => {
    expect(
      transformReferralCode('   https://www.example.com/?via=referral-code   ')
    ).toBe('referral-code');
  });
});
