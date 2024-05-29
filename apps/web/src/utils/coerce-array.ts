// Generic type
export type CoerceArray<T> = T extends any[] ? T : T[];

// Function to coerce the type
export function coerceArray<T>(input?: T | T[] | null): T[] {
  return input ? (Array.isArray(input) ? input : [input]) : [];
}
