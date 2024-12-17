import { phoneNumInIso, splitName } from './utils';

describe('splitName', () => {
  test.each([
    { fullName: '', expectedFirst: '', expectedLast: '' },
    { fullName: 'Zoe', expectedFirst: 'Zoe', expectedLast: '' },
    { fullName: 'Zoe Winters', expectedFirst: 'Zoe', expectedLast: 'Winters' },
    {
      fullName: ' Zoe  Winters  ',
      expectedFirst: 'Zoe',
      expectedLast: 'Winters'
    },
    {
      fullName: ' Zoe  Winters  ',
      expectedFirst: 'Zoe',
      expectedLast: 'Winters'
    },
    {
      fullName: 'Kylo Vahn Solari',
      expectedFirst: 'Kylo',
      expectedLast: 'Vahn Solari'
    },
    {
      fullName: ' Kylo Vahn   Solari  ',
      expectedFirst: 'Kylo',
      expectedLast: 'Vahn Solari'
    }
  ])(
    'should split $fullName to $expectedFirst and $expectedLast',
    async ({ fullName, expectedFirst, expectedLast }) => {
      const { firstName, lastName } = splitName(fullName);
      expect(firstName).toBe(expectedFirst);
      expect(lastName).toBe(expectedLast);
    }
  );
});

describe('phoneNumInIso', () => {
  test.each([
    // California
    {
      phoneNum: '2135551234',
      storeFront: 'USA',
      expectedPhone: '+12135551234',
      expectedCountry: 'US'
    },
    // New York
    {
      phoneNum: '6465554567',
      storeFront: 'US',
      expectedPhone: '+16465554567',
      expectedCountry: 'US'
    },
    // Florida
    {
      phoneNum: '3055557890',
      storeFront: 'US',
      expectedPhone: '+13055557890',
      expectedCountry: 'US'
    },
    // Slovakia
    {
      phoneNum: '902998483',
      storeFront: 'SVK',
      expectedPhone: '+421902998483',
      expectedCountry: 'SK'
    },
    // United Kingdom
    {
      phoneNum: '7123456789',
      storeFront: 'GBR',
      expectedPhone: '+447123456789',
      expectedCountry: 'GB'
    },
    // India
    {
      phoneNum: '9876543210',
      storeFront: 'IND',
      expectedPhone: '+919876543210',
      expectedCountry: 'IN'
    }
  ])(
    'should convert $phoneNum to $storeFront to $expectedPhone',
    async ({ phoneNum, storeFront, expectedPhone, expectedCountry }) => {
      const numberInIso = phoneNumInIso(phoneNum, storeFront);
      expect(numberInIso.phone).toBe(expectedPhone);
      expect(numberInIso.country).toBe(expectedCountry);
    }
  );
});
