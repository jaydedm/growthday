import { CheckboxProps } from '@mui/material';
import Alert from '@mui/material/Alert';
import Checkbox from '@mui/material/Checkbox';
import { ReactNode } from 'react';

export type StyledCheckboxProps = CheckboxProps & {
  label?: ReactNode;
};

export function StyledCheckbox({ label, ...props }: StyledCheckboxProps) {
  return (
    <Alert
      component="label"
      icon={<Checkbox sx={{ margin: -1 }} {...props} />}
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
