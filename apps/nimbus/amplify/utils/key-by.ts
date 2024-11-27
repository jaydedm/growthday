/**
 * Transforms an array into an object where the keys are generated from array items.
 *
 * @param input - The input array
 * @param keyBy - How to generate keys:
 *                - Function that returns a key string
 *                - Property name to use as key
 *                - If omitted, uses item.id
 * @param mapFn - Optional function to transform items
 *
 * @example
 * const users = [{ id: "a1", name: "Alice" }]
 *
 * // Using property
 * keyBy(users, "id")
 * // { "a1": { id: "a1", name: "Alice" }}
 *
 * // Using function
 * keyBy(users, user => user.name)
 * // { "Alice": { id: "a1", name: "Alice" }}
 */
export function keyBy<T extends Object, K extends keyof T>(
  input?: Array<T | undefined | null> | null | undefined,
  keyBy?: K | ((item: T) => string) | null,
  mapFn?: ((item: T) => T) | null
): Record<string, T> {
  const output: Record<string, T> = {};
  input?.forEach((item) => {
    if (item) {
      const itemClone = { ...item };
      const keyValue = keyBy
        ? typeof keyBy === 'function'
          ? keyBy(item)
          : (item[keyBy] as string)
        : 'id' in item
          ? (item.id as string)
          : undefined;

      if (keyValue === undefined || keyValue === null) {
        throw new TypeError(`Invalid key value: ${String(keyValue)}`);
      }

      output[keyValue] = mapFn ? mapFn(itemClone) : itemClone;
    }
  });
  return output;
}
