'use client';

import { styled } from '@mui/material/styles';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

import MuiAccordion, { AccordionProps } from '@mui/material/Accordion';
import MuiAccordionSummary, {
  accordionSummaryClasses,
  AccordionSummaryProps
} from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';

export const StyledAccordion = styled((props: AccordionProps) => (
  <MuiAccordion disableGutters elevation={0} square {...props} />
))({
  border: 'none',
  '&:not(:last-child)': {
    borderBottom: 'none'
  },
  '&::before': {
    display: 'none'
  }
});

export const StyledAccordionSummary = styled((props: AccordionSummaryProps) => (
  <MuiAccordionSummary
    expandIcon={<ExpandMoreIcon color="inherit" />}
    {...props}
  />
))(({ theme }) => ({
  backgroundColor: 'transparent',
  padding: 0,
  [`&, .${accordionSummaryClasses.expandIconWrapper}`]: {
    color: theme.palette.primary.main
  }
}));

export const StyledAccordionDetails = styled(MuiAccordionDetails)({
  padding: 0
});
