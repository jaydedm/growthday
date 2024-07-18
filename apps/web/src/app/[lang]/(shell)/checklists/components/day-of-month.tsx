import { styled } from '@mui/material/styles';
import Typography, { TypographyProps } from '@mui/material/Typography';

/**
 * Props for the DayOfMonth component.
 */
export interface DayOfMonthProps extends TypographyProps {
  selected?: boolean;
}

/**
 * A styled component for displaying the day of the month.
 */
export const DayOfMonth = styled(Typography, {
  // Prevent forwarding the 'selected' prop to the DOM element
  shouldForwardProp: (propName) => propName !== 'selected'
})<DayOfMonthProps>(({ theme, selected }) => ({
  color: selected ? theme.palette.secondary.contrastText : 'inherit',
  fontWeight: '700',
  fontSize: '14px'
}));
