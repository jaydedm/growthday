/**
 * Creates a padded string for sorting purposes by padding two numbers with leading zeros.
 *
 * @param num1 - The first number.
 * @param num2 - The second number.
 * @param padding - The number of digits to pad each number to. Defaults to 5.
 * @returns A formatted string with the two padded numbers separated by a `#`.
 *
 * @example
 * createPaddedSortKey(39, 3); // returns '00039#00003'
 */
export function createPaddedSortKey(
  num1: number,
  num2: number,
  padding: number = 5
): string {
  const paddedNum1 = num1.toString().padStart(padding, '0');
  const paddedNum2 = num2.toString().padStart(padding, '0');
  return `${paddedNum1}#${paddedNum2}`;
}
