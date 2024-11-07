import { RadioProps } from '@mui/material';
import Alert from '@mui/material/Alert';
import Radio from '@mui/material/Radio';
import { ReactNode } from 'react';

export type StyledRadioProps = RadioProps & {
  label?: ReactNode;
};

export function StyledRadio({ label, ...props }: StyledRadioProps) {
  return (
    <Alert
      component="label"
      icon={<Radio sx={{ margin: -1 }} {...props} />}
      severity="success"
      sx={{
        fontSize: '1rem',
        cursor: 'pointer',
        borderWidth: 1,
        borderColor: 'success.main',
        borderStyle: 'solid',
        color: 'text.primary'
      }}
    >
      {label}
    </Alert>
  );
}
