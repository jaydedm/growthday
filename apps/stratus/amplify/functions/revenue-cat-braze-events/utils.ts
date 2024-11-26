export function splitName(name: string | undefined | null) {
  if (!name) {
    return null;
  }

  const nameParts = name
    .trim()
    .split(' ')
    .map((it) => it.trim())
    .filter((it) => it !== '');

  if (nameParts.length === 1) {
    return { firstName: nameParts[0], lastName: '' };
  }

  const lastName = nameParts.pop()!;
  const firstName = nameParts.join(' ');

  return { firstName, lastName };
}

export function convertToSnakeCaseKey(key: string): string {
  // Remove `$` prefix if it exists
  const noDollarKey = key.startsWith('$') ? key.slice(1) : key;

  // Convert camel case to snake case
  return noDollarKey.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

/**
 * This mapping is inspired by RudderStack to Braze transformer.
 * Braze supported values: M, F, O (other), N (not applicable), P (prefer not to say), or nil (unknown).
 * @param gender
 */
export function formatGender(gender: string | null | undefined) {
  if (!gender) {
    return null;
  }

  const genderInLower = gender.toLowerCase();

  if (['w', 'f', 'woman', 'female'].includes(genderInLower)) {
    return 'F';
  }

  if (['m', 'man', 'male'].includes(genderInLower)) {
    return 'M';
  }

  if (['o', 'other'].includes(genderInLower)) {
    return 'O';
  }

  if (['n', 'not-applicable'].includes(genderInLower)) {
    return 'N';
  }

  if (['p'].includes(genderInLower)) {
    return 'P';
  }

  return null;
}
