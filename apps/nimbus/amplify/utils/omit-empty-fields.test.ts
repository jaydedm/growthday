import { omitEmptyFields } from './omit-empty-fields';

describe('omitEmptyFields', () => {
  it('should omit fields with null or undefined values', () => {
    const input = {
      name: 'John Doe',
      age: null,
      email: undefined,
      city: 'New York'
    };
    const result = omitEmptyFields(input);
    expect(result).toEqual({
      name: 'John Doe',
      city: 'New York'
    });
  });

  it('should omit fields with empty string by default', () => {
    const input = {
      name: 'John Doe',
      email: '',
      city: 'New York'
    };
    const result = omitEmptyFields(input);
    expect(result).toEqual({
      name: 'John Doe',
      city: 'New York'
    });
  });

  it('should retain fields with falsy but non-empty values', () => {
    const input = {
      isActive: false,
      count: 0,
      price: 0.0,
      city: 'New York'
    };
    const result = omitEmptyFields(input);
    expect(result).toEqual(input);
  });

  it('should handle empty input object', () => {
    const input = {};
    const result = omitEmptyFields(input);
    expect(result).toEqual({});
  });

  it('should handle null or undefined input', () => {
    const result1 = omitEmptyFields(null);
    const result2 = omitEmptyFields(undefined);
    expect(result1).toEqual({});
    expect(result2).toEqual({});
  });

  it('should allow custom isEmpty function', () => {
    const input = {
      name: 'John Doe',
      email: '',
      city: 'New York',
      tags: []
    };
    const result = omitEmptyFields(
      input,
      (value) => Array.isArray(value) && value.length === 0
    );
    expect(result).toEqual({
      name: 'John Doe',
      email: '',
      city: 'New York'
    });
  });
});
