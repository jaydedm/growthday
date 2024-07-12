import type { Schema } from '@/schema';

/**
 * Type utility to remove `null` from all properties of a given type.
 *
 * @template T - The type from which `null` should be removed.
 */
export type RemoveNull<T> = {
  [P in keyof T]: Exclude<T[P], null>;
};

/**
 * Type alias for a todo item based on the Schema definition.
 */
export type ChecklistItem = Schema['ChecklistItem']['type'];
