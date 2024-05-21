export function coerceArray<T>(input?: T | T[] | null): T[] {
  return (input ? (Array.isArray(input) ? input : [input]) : []).filter(
    Boolean,
  );
}
