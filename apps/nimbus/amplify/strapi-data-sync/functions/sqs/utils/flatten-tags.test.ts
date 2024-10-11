import { IContentTags } from '../strapi/content-tags';
import { flattenTags } from './flatten-tags';

// Test data
const testTags: IContentTags[] = [
  { id: 1, name: 'JavaScript' },
  { id: 2, name: 'TypeScript' },
  { id: 3, name: 'javaScript' }, // Duplicate (case-insensitive)
  { id: 4, name: undefined }, // Null name
  { id: 5, name: 'GraphQL' }
];

// Unit tests for flattenTags
describe('flattenTags', () => {
  it('should return an empty array when input is null', () => {
    expect(flattenTags(null)).toEqual([]);
  });

  it('should return an empty array when input is undefined', () => {
    expect(flattenTags(undefined)).toEqual([]);
  });

  it('should return an empty array when input array is empty', () => {
    expect(flattenTags([])).toEqual([]);
  });

  it('should return a sorted array of unique, lowercase tag names', () => {
    const result = flattenTags(testTags);
    expect(result).toEqual(['graphql', 'javascript', 'typescript']);
  });

  it('should handle an array with only null or undefined names', () => {
    const tagsWithNullNames: IContentTags[] = [
      { id: 1, name: undefined },
      { id: 2, name: undefined }
    ];
    expect(flattenTags(tagsWithNullNames)).toEqual([]);
  });

  it('should handle duplicate tags (case-insensitive)', () => {
    const duplicateTags: IContentTags[] = [
      { id: 1, name: 'Python' },
      { id: 2, name: 'python' }, // Duplicate (case-insensitive)
      { id: 3, name: 'PYTHON' } // Duplicate (case-insensitive)
    ];
    expect(flattenTags(duplicateTags)).toEqual(['python']);
  });

  it('should handle mixed case tag names and return them in lowercase', () => {
    const mixedCaseTags: IContentTags[] = [
      { id: 1, name: 'HTML' },
      { id: 2, name: 'css' },
      { id: 3, name: 'JavaScript' }
    ];
    expect(flattenTags(mixedCaseTags)).toEqual(['css', 'html', 'javascript']);
  });
});
