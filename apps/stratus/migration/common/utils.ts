// Utility functions
import phone from 'phone';

export function splitName(fullName: string): {
  firstName: string;
  lastName: string;
} {
  if (!fullName) return { firstName: '', lastName: '' };
  const parts = fullName.trim().split(/\s+/);
  return parts.length === 1
    ? { firstName: parts[0], lastName: '' }
    : { firstName: parts[0], lastName: parts.slice(1).join(' ') };
}

export function phoneNumInIso(
  phoneNumber: string,
  storeFront: string | null | undefined
): { phone: string; country: string | undefined } {
  if (!storeFront) {
    return {
      phone: phoneNumber,
      country: undefined
    };
  }

  const phn = phone(phoneNumber, { country: storeFront });
  return {
    phone: phn.phoneNumber || phoneNumber,
    country: phn.countryIso2 || undefined
  };
}
