import { styled } from '@mui/material/styles';
import Typography, { TypographyProps } from '@mui/material/Typography';

export const PageHeading = styled(Typography, {
  shouldForwardProp: (propName) => propName !== 'selected'
})<TypographyProps>(({ theme }) => ({
  fontWeight: 600,
  fontSize: '18px',
  lineHeight: '26px'
}));
