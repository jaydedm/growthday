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

/**
 * Joins an array of keywords into a single string separated by a delimiter,
 * '|' by default.
 *
 * Keywords are added to the final string only until the joined string doesn't
 * exceed `maxSize` characters. This is used, e.g. when building categorical
 * values in the ITEMS dataset, which has a limit of 1000 characters.
 */
export function joinToString(
  array: string[],
  maxSize: number,
  delimiter: string = '|'
): string | null {
  const delimiterLength = delimiter.length;

  return array
    .filter((it) => it)
    .reduce<string>((joinedArray, elem) => {
      if (joinedArray.length + elem.length + delimiterLength >= maxSize) {
        return joinedArray;
      }
      return joinedArray ? `${joinedArray}|${elem}` : elem;
    }, '');
}
