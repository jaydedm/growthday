'use client';

import { LinkBehaviour } from '@/components/link-behaviour';
import { PaletteMode, Theme } from '@mui/material';
import { createTheme, ThemeOptions } from '@mui/material/styles';
import { deepmerge } from '@mui/utils';

import defaultShadows, { Shadows } from '@mui/material/styles/shadows';

const shadows = [...defaultShadows] as Shadows;
shadows[1] = '0 0 8px #0000000a';
shadows[2] =
  'rgba(0, 0, 0, 0.1) 0px 4px 6px -1px, rgba(0, 0, 0, 0.06) 0px 2px 4px -1px';

const baseThemeOptions: ThemeOptions = {
  palette: {
    primary: {
      main: '#0077F7',
      contrastText: '#fff',
    },
    secondary: {
      main: '#FF770E',
      contrastText: '#fff',
    },
    success: {
      main: '#40C85E',
      contrastText: '#fff',
    },
    error: {
      main: '#E63E46',
      contrastText: '#fff',
    },
    warning: {
      main: '#FAA700',
      contrastText: '#fff',
    },
  },
  shadows,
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
        fontWeight: 500,
        underline: 'hover',
        color: 'primary',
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
    MuiButton: {
      defaultProps: {
        variant: 'contained',
      },
      styleOverrides: {
        root: {
          borderRadius: 24,
        },
      },
    },
    MuiLoadingButton: {
      defaultProps: {
        variant: 'contained',
      },
    },
    MuiListItemIcon: {
      styleOverrides: {
        root: {
          minWidth: 40,
        },
      },
    },
    MuiCardActionArea: {
      defaultProps: {
        disableRipple: true,
        LinkComponent: LinkBehaviour,
      },
      styleOverrides: {
        root: {
          cursor: 'pointer',
        },
      },
    },
    MuiSvgIcon: {
      styleOverrides: {
        root: {
          verticalAlign: 'middle',
        },
      },
    },
  },
};

export const lightTheme = createTheme(
  deepmerge(baseThemeOptions, {
    palette: {
      mode: 'light',
      background: {
        default: '#F5F5F7',
      },
    },
  })
);

export const darkTheme = createTheme(
  deepmerge(baseThemeOptions, {
    palette: {
      mode: 'dark',
    },
  })
);

export const themeMap: Record<PaletteMode, Theme> = {
  light: lightTheme,
  dark: darkTheme,
};
