/**
 * Formats a number with commas as thousand separators and optional decimal places.
 *
 * @param num - The number to format.
 * @param locale - The locale to format with.
 * @param decimalPlaces - The number of decimal places to include (default is 0).
 * @returns A formatted number string.
 */
export function formatNumber(
  num: number,
  locale: string,
  decimalPlaces: number = 0
): string {
  const options: Intl.NumberFormatOptions = {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces
  };

  return num.toLocaleString('en', options);
}
