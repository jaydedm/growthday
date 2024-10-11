import { IContentTags } from '../strapi/content-tags';

/**
 * Flattens an array of IContentTags into a sorted array of unique, lowercase tag names.
 *
 * @param tags - Array of IContentTags or null/undefined
 * @returns A sorted array of unique, lowercase tag names.
 */
export function flattenTags(tags: IContentTags[] | null | undefined): string[] {
  if (!tags || tags.length === 0) {
    return [];
  }

  // Extract and normalize tag names (to lowercase), filtering out undefined or null names
  const flattenedTags = tags
    .map((tag) => tag.name?.toLowerCase())
    .filter((name): name is string => !!name);

  return Array.from(new Set(flattenedTags)).sort();
}
