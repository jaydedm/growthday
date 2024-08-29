import { Slugify } from './slugify';

describe('Slugify.toSlug', () => {
  test('should convert a simple title to a slug', () => {
    expect(Slugify.toSlug('Hello World')).toBe('hello-world');
  });

  test('should handle titles with special characters', () => {
    expect(Slugify.toSlug('Hello, World!')).toBe('hello-world');
  });

  test('should handle titles with multiple spaces and hyphens', () => {
    expect(Slugify.toSlug('Hello   World---Example')).toBe(
      'hello-world-example'
    );
  });

  test('should handle titles with leading and trailing spaces', () => {
    expect(Slugify.toSlug('   Hello World   ')).toBe('hello-world');
  });

  test('should handle titles with mixed case', () => {
    expect(Slugify.toSlug('hElLo WoRLd')).toBe('hello-world');
  });

  test('should return an empty string for an empty title', () => {
    expect(Slugify.toSlug('')).toBe('');
  });

  test('should remove non-word characters', () => {
    expect(Slugify.toSlug('Hello @World# 2024!')).toBe('hello-world-2024');
  });
});

describe('Slugify.toSlug', () => {
  test('should add a new suffix to a valid slug', () => {
    expect(Slugify.incrementCollisionSuffix('hello-world')).toBe(
      'hello-world-2'
    );
  });
  test('should increment a suffix when one already exists', () => {
    expect(Slugify.incrementCollisionSuffix('hello-world-2')).toBe(
      'hello-world-3'
    );
  });

  test('should increment a long suffix when one already exists', () => {
    expect(Slugify.incrementCollisionSuffix('hello-world-9')).toBe(
      'hello-world-10'
    );
  });

  test('should slugify the string if it is not a valid slug', () => {
    expect(Slugify.incrementCollisionSuffix('Hello World')).toBe(
      'hello-world-2'
    );
  });
});
