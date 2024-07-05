import {
  formLabelClasses,
  inputBaseClasses,
  selectClasses,
} from '@mui/material';
import { outlinedInputClasses } from '@mui/material/OutlinedInput';
import { styled } from '@mui/material/styles';
import { TextFieldElement } from 'react-hook-form-mui';

export const StyledTextField = styled(TextFieldElement)(({ theme }) => ({
  [`& .${formLabelClasses.root}`]: {
    transform: 'translate(12px, 7px) scale(0.75)',
    fontWeight: 600,
    color: theme.palette.text.primary,
  },
  [`& .${outlinedInputClasses.input}, & .${inputBaseClasses.multiline}, & .${selectClasses.select}`]:
    {
      paddingTop: 25,
      paddingBottom: 8,
      paddingLeft: 12,
      paddingRight: 12,
    },
  [`& textarea.${outlinedInputClasses.input}`]: {
    padding: 0,
  },
  [`& .${outlinedInputClasses.notchedOutline}`]: {
    top: 0,
    legend: {
      display: 'none',
    },
  },
}));
