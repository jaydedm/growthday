import { styled } from '@mui/material/styles';
import Typography, { TypographyProps } from '@mui/material/Typography';

/**
 * Props for the DayOfWeek component.
 */
export interface DayOfWeekProps extends TypographyProps {
  selected?: boolean;
  disabled?: boolean;
}

/**
 * A styled component for displaying the day of the week in the checklist calendar.
 */
export const DayOfWeek = styled(Typography, {
  // Prevent forwarding the 'selected' prop to the DOM element
  shouldForwardProp: (propName) => !['selected', 'disabled'].includes(propName as string)
})<DayOfWeekProps>(({ theme, selected, disabled }) => ({
  color: selected
    ? theme.palette.mode === 'light'
      ? theme.palette.secondary.main
      : theme.palette.secondary.dark
    : disabled
      ? theme.palette.text.disabled
      : 'inherit',
  fontWeight: selected ? '700' : 'auto',
  fontSize: '14px'
}));
