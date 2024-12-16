export function omitEmptyFields<T extends Object>(
  input?: T | null | undefined,
  isEmpty: (value: any) => boolean = (value) =>
    value == null || value === '' || value === undefined
): Partial<T> {
  if (!input) return {} as Partial<T>;

  return Object.entries(input).reduce((result, [key, value]) => {
    if (!isEmpty(value)) {
      (result as T)[key as keyof T] = value;
    }
    return result;
  }, {} as Partial<T>);
}
