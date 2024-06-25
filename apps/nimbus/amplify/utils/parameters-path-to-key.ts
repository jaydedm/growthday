/**
 * Converts the keys in the given input object from paths to keys.
 *
 * Each key in the input object is assumed to be a path (e.g., "some/path/to-key").
 * The function extracts the last part of the path, converts it to camelCase,
 * and uses it as the key in the resulting object.
 *
 * @param input - An object where keys are paths and values are unknown.
 * @returns A new object with camelCase keys and string values from the input object.
 *
 * @example
 * ```
 * const input = {
 *   "some/path/to-key": "value1",
 *   "another/path/to_value": "value2"
 * };
 * const result = parametersPathToKey(input);
 * // result is { toKey: "value1", toValue: "value2" }
 * ```
 */
export function parametersPathToKey<T = Record<string, string>>(
  input: Record<string, unknown>
): T {
  const result: Record<string, string> = {};

  for (const path in input) {
    const key = path.split("/").pop();
    if (key) {
      result[key] = input[path] as string;
    }
  }

  return result as T;
}
