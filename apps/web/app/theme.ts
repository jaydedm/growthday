'use client';

import {
  experimental_extendTheme as extendTheme
} from '@mui/material/styles';
import { ThemeOptions } from '@mui/material/styles';

const options: ThemeOptions = {
  components: {
    MuiAppBar: {
      styleOverrides: {
        colorPrimary: {
          backgroundColor: "#ff770d"
        }
      }
    }
  }
}

const theme = extendTheme(options);

export default theme;
