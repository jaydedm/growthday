export function transformReferralCode(
  input?: string | null | number
): string | null {
  if (!input) return null;

  let referralCode = input.toString().trim().toLowerCase();

  const viaIndex = referralCode.indexOf('via=');
  if (viaIndex !== -1) {
    referralCode = referralCode.slice(viaIndex + 4).split('&')[0];
  }

  return referralCode.replace(/[^a-z0-9-_]/g, ''); // Remove invalid characters
}
