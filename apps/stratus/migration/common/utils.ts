// Utility functions
export function splitName(fullName: string) {
  if (!fullName) return { firstName: '', lastName: '' };
  const parts = fullName.trim().split(/\s+/);
  return parts.length === 1
    ? { firstName: parts[0], lastName: '' }
    : { firstName: parts[0], lastName: parts.slice(1).join(' ') };
}
