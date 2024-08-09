import { toTimestamp } from './time';

describe('toTimestamp', () => {
  test.each([
    { input: '2024-08-09T12:00:00Z', expected: 1723204800000 },
    { input: '2024-08-09', expected: 1723161600000 },
    { input: null, expected: null },
    { input: undefined, expected: null },
    { input: '', expected: null },
    { input: 'invalid-date', expected: null, shouldLogError: true }
  ])('returns $expected for input $input', ({ input, expected }) => {
    const result = toTimestamp(input);
    expect(result).toBe(expected);
  });
});
