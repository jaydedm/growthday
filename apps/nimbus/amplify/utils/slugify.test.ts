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

  // New Tests for Unicode and Accents
  test('should handle titles with accented characters', () => {
    expect(Slugify.toSlug('Café con Leche')).toBe('café-con-leche');
  });

  test('should handle titles with Unicode characters', () => {
    expect(Slugify.toSlug('Привет мир')).toBe('привет-мир');
  });

  test('should handle titles with mixed Unicode and ASCII characters', () => {
    expect(Slugify.toSlug('Hello Мир')).toBe('hello-мир');
  });

  test('should handle titles with complex Unicode characters', () => {
    expect(Slugify.toSlug('こんにちは 世界')).toBe('こんにちは-世界');
  });
});

describe('Slugify.incrementCollisionSuffix', () => {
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

  // New Tests for Unicode and Accents
  test('should add a suffix to a slug with Unicode characters', () => {
    expect(Slugify.incrementCollisionSuffix('привет-мир')).toBe('привет-мир-2');
  });

  test('should increment suffix with accents in the slug', () => {
    expect(Slugify.incrementCollisionSuffix('café-con-leche')).toBe(
      'café-con-leche-2'
    );
  });

  test('should slugify and add a suffix for non-slugified Unicode string', () => {
    expect(Slugify.incrementCollisionSuffix('Привет Мир')).toBe('привет-мир-2');
  });
});
