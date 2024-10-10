import { IKeywordGroup } from '../strapi/keyword-group';

/**
 * Flattens an array of `Keyword-Group` collection into a sorted array
 * of unique, lowercase keywords.
 */
export function flattenKeywords(
  keywordGroups: IKeywordGroup[] | null | undefined
): string[] {
  if (!keywordGroups) {
    return [];
  }

  const flattenedKeywords = keywordGroups.reduce(
    (acc: Set<string>, group: IKeywordGroup) => {
      if (group.keywords) {
        group.keywords.forEach((it: string) => acc.add(it.toLowerCase()));
      }
      return acc;
    },
    new Set<string>()
  );

  return Array.from(flattenedKeywords).sort();
}
