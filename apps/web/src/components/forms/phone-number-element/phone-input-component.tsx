import { InputAdornment, TextField, TextFieldProps } from '@mui/material';
import { ForwardedRef, forwardRef } from 'react';
import { useController } from 'react-hook-form-mui';

// eslint-disable-next-line react/display-name
export const PhoneInputComponent = forwardRef(
  (props: TextFieldProps, ref: ForwardedRef<HTMLInputElement>) => {
    const {
      fieldState: { error },
    } = useController({ name: props.name! });
    return (
      <TextField
        InputProps={{
          startAdornment: (
            <InputAdornment sx={{ width: 36 }} position="start" />
          ),
        }}
        error={!!error}
        helperText={error ? error.message : props.helperText}
        inputRef={ref}
        {...props}
      />
    );
  }
);
