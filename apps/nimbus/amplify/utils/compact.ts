export function compact<T>(
  input: Array<T | null | undefined> | null | undefined
): T[] {
  if (!input) return [];

  return input.filter((item): item is NonNullable<T> => !!item);
}
