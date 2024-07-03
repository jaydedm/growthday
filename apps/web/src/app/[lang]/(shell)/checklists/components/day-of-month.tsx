import { styled } from '@mui/material/styles';
import Typography, { TypographyProps } from '@mui/material/Typography';

/**
 * Props for the DayOfMonth component.
 * 
 * @extends TypographyProps
 * @property {boolean} [selected] - Indicates if the day is selected.
 */
export interface DayOfMonthProps extends TypographyProps {
  selected?: boolean;
}

/**
 * A styled component for displaying the day of the month.
 * 
 * @param {DayOfMonthProps} props - The props for the DayOfMonth component.
 * @returns {JSX.Element} The styled DayOfMonth component.
 */
export const DayOfMonth = styled(Typography, {
  // Prevent forwarding the 'selected' prop to the DOM element
  shouldForwardProp: (propName) => propName !== 'selected'
})<DayOfMonthProps>(({ theme, selected }) => ({
  color: selected ? theme.palette.secondary.contrastText : 'inherit',
  fontWeight: '700',
  fontSize: '14px'
}));
