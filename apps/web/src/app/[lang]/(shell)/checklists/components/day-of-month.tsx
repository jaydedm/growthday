import { styled } from '@mui/material/styles';
import Typography, { TypographyProps } from '@mui/material/Typography';

/**
 * Props for the DayOfMonth component.
 */
export interface DayOfMonthProps extends TypographyProps {
  selected?: boolean;
  disabled?: boolean;
}

/**
 * A styled component for displaying the day of the month.
 */
export const DayOfMonth = styled(Typography, {
  // Prevent forwarding the 'selected' prop to the DOM element
  shouldForwardProp: (propName) => !['selected', 'disabled'].includes(propName as string)
})<DayOfMonthProps>(({ theme, selected, disabled }) => ({
  color: selected
    ? theme.palette.secondary.contrastText
    : disabled
      ? theme.palette.text.disabled
      : 'inherit',
  fontWeight: '700',
  fontSize: '14px'
}));
