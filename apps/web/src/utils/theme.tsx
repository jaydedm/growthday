'use client';

import { LinkBehaviour } from '@/components/link-behaviour';
import { ThemeOptions } from '@mui/material/styles';
import { experimental_extendTheme as extendTheme } from '@mui/material/styles';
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
      contrastText: '#fff'
    },
    secondary: {
      main: '#FF770E',
      contrastText: '#fff'
    },
    success: {
      main: '#40C85E',
      contrastText: '#fff'
    },
    error: {
      main: '#E63E46',
      contrastText: '#fff'
    },
    warning: {
      main: '#FAA700',
      contrastText: '#fff'
    }
  },
  shadows,
  shape: {
    borderRadius: 6
  },
  typography: {
    fontFamily: 'inherit',
    button: {
      textTransform: 'none'
    }
  },
  components: {
    MuiButton: {
      defaultProps: {
        variant: 'contained'
      },
      styleOverrides: {
        root: {
          borderRadius: 24
        }
      },
      variants: [
        {
          props: { variant: 'filter' },
          style: ({ theme }) => ({
            height: '44px',
            borderRadius: '6px',
            backgroundColor:
              theme.palette.mode === 'dark' ? theme.palette.grey[900] : '#FFF',
            color: 'text.primary',
            fontSize: '14px',
            '&:hover': {
              backgroundColor:
                theme.palette.mode === 'dark'
                  ? theme.palette.grey[800]
                  : theme.palette.grey[300],
              color: theme.palette.mode === 'dark' ? '#FFF' : 'text.primary'
            },
            '&.Mui-selected': {
              backgroundColor: theme.palette.mode === 'dark' ? '#FFF' : '#000',
              color: theme.palette.mode === 'dark' ? '#000' : '#FFF'
            }
          })
        }
      ]
    },
    MuiButtonBase: {
      defaultProps: {
        LinkComponent: LinkBehaviour
      },
      styleOverrides: {
        root: {
          fontFamily: 'inherit'
        }
      }
    },
    MuiCardActionArea: {
      defaultProps: {
        disableRipple: true,
        LinkComponent: LinkBehaviour
      },
      styleOverrides: {
        root: {
          cursor: 'pointer'
        }
      }
    },
    MuiInputBase: {
      styleOverrides: {
        root: {
          fontFamily: 'inherit'
        }
      }
    },
    MuiLink: {
      defaultProps: {
        component: LinkBehaviour,
        fontWeight: 500,
        underline: 'hover',
        color: 'primary'
      },
      styleOverrides: {
        root: {
          fontFamily: 'inherit'
        }
      }
    },
    MuiListItemIcon: {
      styleOverrides: {
        root: {
          minWidth: 40
        }
      }
    },
    MuiLoadingButton: {
      defaultProps: {
        variant: 'contained'
      },
      styleOverrides: {
        root: {
          fontFamily: 'inherit'
        }
      }
    },
    MuiStack: {
      defaultProps: {
        direction: 'row',
        spacing: 1
      }
    },
    MuiSvgIcon: {
      styleOverrides: {
        root: {
          verticalAlign: 'middle'
        }
      }
    },
    // MuiOutlinedInput: {
    //   styleOverrides: {
    //     input: {
    //       padding: '14px', // TODO: Is there a way to restrict this padding to not apply to size="small"
    //     },
    //   },
    // },
    MuiTreeItem: {
      styleOverrides: {
        label: {
          fontFamily: 'inherit'
        }
      }
    },
    MuiTreeItem2: {
      styleOverrides: {
        label: {
          fontFamily: 'inherit'
        }
      }
    },
    MuiTypography: {
      styleOverrides: {
        root: {
          fontFamily: 'inherit'
        }
      }
    }
  }
};

export const theme = extendTheme({
  colorSchemes: {
    light: deepmerge(
      baseThemeOptions,
      {
        palette: {
          background: {
            default: '#F5F5F7'
          }
        }
      },
      { clone: true }
    ),
    dark: deepmerge(baseThemeOptions, {}, { clone: true })
  }
});
