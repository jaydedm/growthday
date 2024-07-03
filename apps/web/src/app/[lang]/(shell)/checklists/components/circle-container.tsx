import { styled } from '@mui/material/styles';
import Box, { BoxProps } from '@mui/material/Box';

/**
 * Props for the CircleContainer component.
 * 
 * @extends BoxProps
 * @property {boolean} [selected] - Indicates if the circle is selected.
 */
interface CircleContainerProps extends BoxProps {
  selected?: boolean;
}

/**
 * A styled component for a circular container.
 * 
 * @param {CircleContainerProps} props - The props for the CircleContainer component.
 * @returns {JSX.Element} The styled CircleContainer component.
 */
export const CircleContainer = styled(Box, {
  // Prevent forwarding the 'selected' prop to the DOM element
  shouldForwardProp: (propName) => propName !== 'selected'
})<CircleContainerProps>(({ theme, selected }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '30px',
  height: '30px',
  borderRadius: '50%',
  backgroundColor: selected ? theme.palette.secondary.main : 'inherit',
  color: selected ? theme.palette.secondary.contrastText : 'inherit',
}));
