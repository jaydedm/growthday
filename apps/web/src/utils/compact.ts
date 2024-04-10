export function compact<T>(array?: Array<T | null | undefined> | null): T[] {
  return (array?.filter(Boolean) ?? []) as T[];
}
