import './validation';
import * as yup from 'yup';

describe('Yup phone validation with extensive phone number testing', () => {
  const schema = yup.object().shape({
    phoneNumber: yup.string().nullable().phone('Invalid phone number'),
  });

  const phoneNumbers = [
    { number: '+12345678900', valid: true },
    { number: '+1 800 555 5555', valid: true },
    { number: '+442071234567', valid: true },
    { number: '+44 7911 123456', valid: true },
    { number: '+498912345678', valid: true },
    { number: '+819012345678', valid: true },
    { number: '+61234567890', valid: true },
    { number: '+27831234567', valid: true },
    { number: '+5511987654321', valid: true },
    { number: '+8613800123456', valid: true },
    { number: '+74951234567', valid: true },
    { number: '+919876543210', valid: true },
    { number: '12345', valid: false },
    { number: '+12345', valid: false },
    { number: 'abcdefghij', valid: false },
    { number: '0000000000', valid: false },
    { number: 'not a phone number', valid: false },
    { number: '', valid: false },
    { number: '   ', valid: false },
    { number: '+123-456-7890', valid: false },
    { number: '+44-1632-960961', valid: false },
    { number: null, valid: false },
    { number: undefined, valid: false },
  ];

  phoneNumbers.forEach(({ number, valid }) => {
    const testDescription = valid ? 'validate' : 'invalidate';

    it(`should ${testDescription} phone number: ${number}`, async () => {
      if (valid) {
        await expect(schema.validate({ phoneNumber: number })).resolves.toEqual(
          { phoneNumber: number }
        );
      } else {
        await expect(schema.validate({ phoneNumber: number })).rejects.toThrow(
          'Invalid phone number'
        );
      }
    });
  });
});
