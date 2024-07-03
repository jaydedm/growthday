import { styled } from '@mui/material/styles';
import Typography, { TypographyProps } from '@mui/material/Typography';

/**
 * Props for the DayOfWeek component.
 * 
 * @extends TypographyProps
 * @property {boolean} [selected] - Indicates if the day of the week is selected.
 */
export interface DayOfWeekProps extends TypographyProps {
  selected?: boolean;
}

/**
 * A styled component for displaying the day of the week.
 * 
 * @param {DayOfWeekProps} props - The props for the DayOfWeek component.
 * @returns {JSX.Element} The styled DayOfWeek component.
 */
export const DayOfWeek = styled(Typography, {
  // Prevent forwarding the 'selected' prop to the DOM element
  shouldForwardProp: (propName) => propName !== 'selected'
})<DayOfWeekProps>(({ theme, selected }) => ({
  color: selected ? theme.palette.secondary.main : 'inherit',
  fontWeight: selected ? '700' : 'auto',
  fontSize: '14px',
}));
