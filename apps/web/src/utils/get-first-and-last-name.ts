import words from 'lodash-es/words';

type FirstAndLastName = {
  firstName: string;
  lastName: string;
};

/**
 * Splits a full name string into first and last name components.
 *
 * @param fullName - The full name to be split. The function trims any leading or
 * trailing whitespace and splits the name into words using lodash's `words` function.
 *
 * @returns An object containing:
 * - `firstName`: The first part of the name. If the input contains multiple words,
 *   it represents all words except the last one.
 * - `lastName`: The last word of the name. If the input contains only one word, it
 *   will be used as the `firstName` and `lastName` will be an empty string.
 *
 * @example
 * ```typescript
 * getFirstAndLastName('John Doe');
 * // Returns: { firstName: 'John', lastName: 'Doe' }
 *
 * getFirstAndLastName('Alice Smith Johnson');
 * // Returns: { firstName: 'Alice Smith', lastName: 'Johnson' }
 *
 * getFirstAndLastName('Charlie');
 * // Returns: { firstName: 'Charlie', lastName: '' }
 * ```
 */
export function getFirstAndLastName(fullName: string): FirstAndLastName {
  const nameParts = words(fullName.trim());
  if (nameParts.length === 1) {
    return { firstName: nameParts[0], lastName: '' };
  }
  const firstName = nameParts.slice(0, -1).join(' ');
  const lastName = nameParts.slice(-1).join(' ');
  return { firstName, lastName };
}
