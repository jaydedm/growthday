import 'react-phone-number-input/style.css';
import { PhoneInputComponent } from './phone-input-component';
import { styled, TextFieldProps } from '@mui/material';
import PhoneInput, { Props } from 'react-phone-number-input/react-hook-form';
import { FieldValues } from 'react-hook-form-mui';
import './validation';

export type PhoneNumberElementProps = Props<TextFieldProps, FieldValues>;

const StyledPhoneInput = styled(PhoneInput)<PhoneNumberElementProps>(
  ({ size }) => ({
    '& .PhoneInputCountry': {
      width: 56,
      height: size === 'small' ? 40 : 56,
      marginRight: -56,
      paddingLeft: 12
    },
    '& .PhoneInputCountry:has(+ .PhoneInputInput > .MuiFormLabel-root)': {
      top: 22
    }
  })
);

export function PhoneNumberElement(props: PhoneNumberElementProps) {
  return (
    <StyledPhoneInput
      defaultCountry="US"
      inputComponent={PhoneInputComponent}
      {...props}
    />
  );
}
