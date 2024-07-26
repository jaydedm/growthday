import '@mui/lab/themeAugmentation';
import '@mui/system/themeAugmentation';
import '@mui/material/themeCssVarsAugmentation';
import '@mui/x-data-grid/themeAugmentation';
import '@mui/x-tree-view/themeAugmentation';
import '@mui/x-date-pickers/themeAugmentation';
import { ButtonPropsVariantOverrides } from '@mui/material/Button';

declare module '@mui/material/Button' {
  interface ButtonPropsVariantOverrides {
    filter: true;
    neutral: true;
  }
}
