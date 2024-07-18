import { styled } from '@mui/material/styles';
import Box, { BoxProps } from '@mui/material/Box';

/**
 * Props for the CircleContainer component.
 */
interface CircleContainerProps extends BoxProps {
  selected?: boolean;
}

/**
 * A styled component for a circular container.
 */
export const CircleContainer = styled(Box, {
  // Prevent forwarding the 'selected' prop to the DOM element
  shouldForwardProp: (propName) => propName !== 'selected'
})<CircleContainerProps>(({ theme, selected }) => {
  return {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    backgroundColor: selected
      ? theme.palette.mode === 'light'
        ? theme.palette.secondary.main
        : theme.palette.secondary.dark
      : 'inherit',
    color: selected ? theme.palette.secondary.contrastText : 'inherit'
  };
});
