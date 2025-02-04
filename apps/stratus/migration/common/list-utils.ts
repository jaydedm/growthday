/**
 * Splits an array into chunks of a specified size and returns a generator.
 *
 * @param arr - The array to be split into chunks.
 * @param size - The size of each chunk.
 * @return A generator that yields arrays of provided size
 */
export function* chunks<T>(arr: T[], size: number): Generator<T[], void> {
  if (size < 1) {
    throw new Error(`Invalid chunk size ${size}`);
  }
  for (let i = 0; i < arr.length; i += size) {
    yield arr.slice(i, i + size);
  }
}
