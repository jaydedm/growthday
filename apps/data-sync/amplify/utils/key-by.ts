export function keyBy<T extends { id: string } = any>(
  input?: Array<T | undefined | null>,
  keyBy?: (item: T) => string,
  mapFn?: (item: T) => T,
): Record<string, T> {
  const output: Record<string, T> = {};
  input?.forEach((item) => {
    if (item) {
      const itemClone = { ...item };
      const id = keyBy ? keyBy(item) : item.id;
      output[id] = mapFn ? mapFn(itemClone) : itemClone;
    }
  });
  return output;
}
