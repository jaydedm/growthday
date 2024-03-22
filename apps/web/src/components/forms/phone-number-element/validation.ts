import { isValidPhoneNumber } from 'react-phone-number-input';
import * as yup from 'yup';

declare module 'yup' {
  export interface StringSchema {
    phone(errorMessage: string): StringSchema;
  }
}

yup.addMethod(yup.string, 'phone', function (errorMessage: string) {
  return this.test('test-phone-number', errorMessage, (value?: string) => {
    try {
      return isValidPhoneNumber(value || '');
    } catch {
      return false;
    }
  });
});
