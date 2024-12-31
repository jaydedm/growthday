import { Loading } from '@/components/loading';
import { Collapse } from '@mui/material';
import Box from '@mui/material/Box';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import { useTheme } from '@mui/material/styles';
import {
  CardElement,
  CardElementProps,
  useElements
} from '@stripe/react-stripe-js';
import { StripeElementChangeEvent, StripeError } from '@stripe/stripe-js';
import { useState } from 'react';

export type MuiCardElementProps = CardElementProps & {
  error?: StripeElementChangeEvent['error'] | StripeError;
  isLoading?: boolean;
};

export function MuiCardElement({
  error,
  isLoading,
  ...props
}: MuiCardElementProps) {
  const [focused, setFocused] = useState(false);
  const { palette } = useTheme();
  const elements = useElements();
  const card = elements?.getElement(CardElement);

  return (
    <FormControl
      onClick={() => card?.focus()}
      error={Boolean(error)}
      variant="outlined"
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          padding: '18px 14px',
          borderRadius: 1,
          minHeight: 20,
          cursor: 'text',
          boxShadow: `0 0 0 1px rgba(${palette.common.onBackgroundChannel} / 0.23) inset`,
          '&:hover': {
            boxShadow: `0 0 0 1px ${palette.text.primary} inset`
          },
          ...(focused
            ? {
                '&, &:hover': {
                  boxShadow: `0 0 0 2px ${palette.primary.main} inset`
                }
              }
            : {}),
          ...(error
            ? {
                '&, &:hover': {
                  boxShadow: `0 0 0 2px ${palette.error.main} inset`
                }
              }
            : {})
        }}
      >
        <Box flex={1}>
          <CardElement
            {...props}
            onFocus={(event) => {
              setFocused(true);
              props.onFocus?.(event);
            }}
            onBlur={(event) => {
              setFocused(false);
              props.onBlur?.(event);
            }}
            options={{
              ...props.options,
              style: {
                base: {
                  fontFamily: 'Inter',
                  fontSize: '16px',
                  color: palette.text.primary,
                  '::placeholder': {
                    color: palette.text.disabled
                  }
                },
                invalid: {
                  color: palette.text.primary
                }
              }
            }}
          />
        </Box>
        {isLoading && (
          <Collapse in={isLoading} orientation="horizontal">
            <Loading size={19.2} />
          </Collapse>
        )}
      </Box>
      {error?.message && <FormHelperText>{error.message}</FormHelperText>}
    </FormControl>
  );
}
