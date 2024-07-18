import { styled } from '@mui/material/styles';
import IconButton, { IconButtonProps } from '@mui/material/IconButton';

/**
 * Props for the PaperIconButton component.
 */
interface PaperIconButtonProps extends IconButtonProps {
  elevation?: number;
  borderRadius?: number;
}

/**
 * A custom IconButton that has Paper appearance and behavior.
 */
export const PaperIconButton = styled(IconButton, {
  shouldForwardProp: (propName) =>
    propName !== 'elevation' && propName !== 'borderRadius'
})<PaperIconButtonProps>(({ theme, elevation, borderRadius }) => ({
  backgroundColor: theme.palette.background.paper,
  boxShadow: theme.shadows[elevation || 3],
  borderRadius: borderRadius || '50%',
  '&:hover': {
    backgroundColor:
      theme.palette.mode === 'light'
        ? theme.palette.secondary.main
        : theme.palette.secondary.dark,
    color: theme.palette.secondary.contrastText,
    boxShadow: theme.shadows[(elevation || 3) * 3]
  }
}));
