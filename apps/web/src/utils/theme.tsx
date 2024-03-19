'use client';

import { LinkBehaviour } from '@/components/link-behaviour';
import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0077F7',
      contrastText: '#fff',
    },
    secondary: {
      main: '#FF770E',
      contrastText: '#fff',
    },
    success: {
      main: '#158551',
      contrastText: '#fff',
    },
    error: {
      main: '#E0121F',
      contrastText: '#fff',
    },
    warning: {
      main: '#FAA700',
      contrastText: '#fff',
    },
    background: {
      default: '#F7F8FA',
    },
  },
  shape: {
    borderRadius: 6,
  },
  typography: {
    fontFamily: 'inherit',
    button: {
      textTransform: 'none',
    },
  },
  components: {
    MuiLink: {
      defaultProps: {
        component: LinkBehaviour,
        underline: 'always',
        fontWeight: 500,
        color: 'text.secondary',
      },
    },
    MuiStack: {
      defaultProps: {
        direction: 'row',
        spacing: 1,
      },
    },
    MuiButtonBase: {
      defaultProps: {
        LinkComponent: LinkBehaviour,
      },
    },
  },
});
