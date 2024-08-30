import TextField from '@mui/material/TextField';
import { alpha, styled } from '@mui/material/styles';

export const StyledTextField = styled(TextField, {
  shouldForwardProp: (propName) => propName !== 'expanded'
})<{ expanded: boolean }>(({ theme, expanded }) => ({
  [`&, .MuiOutlinedInput-root, .MuiInputAdornment-root, .MuiOutlinedInput-input`]:
    {
      color: expanded ? theme.palette.text.primary : 'inherit',
      [`.MuiInputAdornment-root .MuiSvgIcon-root, &::placeholder`]: {
        opacity: 0.7
      }
    },
  [`.MuiOutlinedInput-root`]: {
    border: 'none!important',
    backgroundColor: alpha(
      expanded && theme.palette.mode === 'dark'
        ? theme.palette.common.white
        : theme.palette.common.black,
      0.12
    )
  },
  [`.MuiOutlinedInput-notchedOutline`]: {
    borderColor: 'transparent',
    borderWidth: `1px!important`
  },
  [`&:hover, .MuiOutlinedInput-root:hover`]: {
    [`.MuiOutlinedInput-notchedOutline`]: {
      borderColor: alpha(theme.palette.background.paper, 0.25)
    }
  },
  [`&.Mui-focused, &:focus, &:focus-within`]: {
    [`&, .MuiOutlinedInput-root, .MuiInputAdornment-root, .MuiOutlinedInput-input`]:
      {
        color: theme.palette.text.primary
      },
    [`&, &:hover, .MuiOutlinedInput-root:hover`]: {
      [`.MuiOutlinedInput-notchedOutline, .MuiOutlinedInput-notchedOutline:hover`]:
        {
          borderColor: 'transparent'
        }
    },
    ...(!expanded && {
      [`.MuiOutlinedInput-root`]: {
        backgroundColor: theme.palette.background.paper
      }
    })
  }
}));
