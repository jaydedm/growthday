import { getFirstAndLastName } from './get-first-and-last-name';

describe('getFirstAndLastName', () => {
  it('should split a full name into first and last names', () => {
    expect(getFirstAndLastName('John Doe')).toEqual({
      firstName: 'John',
      lastName: 'Doe'
    });
  });

  it('should handle names with more than two words', () => {
    expect(getFirstAndLastName('Alice Smith Johnson')).toEqual({
      firstName: 'Alice Smith',
      lastName: 'Johnson'
    });
  });

  it('should handle single word names', () => {
    expect(getFirstAndLastName('Charlie')).toEqual({
      firstName: 'Charlie',
      lastName: ''
    });
  });

  it('should trim leading and trailing whitespace', () => {
    expect(getFirstAndLastName('  John Doe  ')).toEqual({
      firstName: 'John',
      lastName: 'Doe'
    });
  });

  it('should return empty strings for first and last names if input is empty', () => {
    expect(getFirstAndLastName('')).toEqual({ firstName: '', lastName: '' });
  });

  it('should handle names with multiple spaces between words', () => {
    expect(getFirstAndLastName('John   Doe')).toEqual({
      firstName: 'John',
      lastName: 'Doe'
    });
  });
});
