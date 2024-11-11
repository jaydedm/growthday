import axios from 'axios';
import {
  convertToSnakeCaseKey,
  formatGender,
  postBrazeUserTrack,
  splitName
} from './utils';

jest.mock('axios');
jest.mock('@aws-lambda-powertools/parameters/ssm', () => {
  return {
    SSMProvider: jest.fn(() => {
      return {
        get: jest
          .fn()
          .mockReturnValueOnce('https://braze')
          .mockResolvedValueOnce('api-key')
      };
    })
  };
});

describe('postBrazeUserTrack', () => {
  it('calls /users/track', async () => {
    await postBrazeUserTrack({ events: [] });

    expect(axios.post).toHaveBeenCalledWith(
      'https://braze/users/track',
      { events: [] },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer api-key'
        }
      }
    );
  });
});

describe('splitName', () => {
  test.each([{ name: null }, { name: undefined }, { name: '' }])(
    'should return null for name $name',
    async ({ name }) => {
      expect(splitName(name)).toBeNull();
    }
  );

  test.each([
    { name: 'John Doe', firstName: 'John', lastName: 'Doe' },
    { name: 'John', firstName: 'John', lastName: '' },
    { name: 'John     Doe', firstName: 'John', lastName: 'Doe' },
    { name: 'John     Doe', firstName: 'John', lastName: 'Doe' },
    { name: 'Anna Marie Vargus', firstName: 'Anna Marie', lastName: 'Vargus' },
    { name: 'Sam Wittmer-Smith', firstName: 'Sam', lastName: 'Wittmer-Smith' }
  ])(
    'should split $name into $firstName and $lastName',
    async ({ name, firstName, lastName }) => {
      const result = splitName(name);
      expect(result?.firstName).toBe(firstName);
      expect(result?.lastName).toBe(lastName);
    }
  );
});

describe('convertToSnakeCaseKey', () => {
  test.each([
    { key: 'firstName', expected: 'first_name' },
    { key: '$lastName', expected: 'last_name' },
    { key: '$email', expected: 'email' },
    { key: '$more_combinedAttribute', expected: 'more_combined_attribute' }
  ])('should split $key into $expected', async ({ key, expected }) => {
    expect(convertToSnakeCaseKey(key)).toBe(expected);
  });
});

describe('formatGender', () => {
  test.each([
    { gender: 'w', expected: 'F' },
    { gender: 'f', expected: 'F' },
    { gender: 'femaLE', expected: 'F' },
    { gender: 'M', expected: 'M' },
    { gender: 'MAN', expected: 'M' },
    { gender: 'MALE', expected: 'M' },
    { gender: 'o', expected: 'O' },
    { gender: 'OTHER', expected: 'O' },
    { gender: 'n', expected: 'N' },
    { gender: 'p', expected: 'P' },
    { gender: 'unknown', expected: null },
    { gender: undefined, expected: null },
    { gender: null, expected: null }
  ])('should convert $gender into $expected', async ({ gender, expected }) => {
    expect(formatGender(gender)).toBe(expected);
  });
});
