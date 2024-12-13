import { lighten } from '@mui/material';
import { styled } from '@mui/material/styles';
import TimelineItem from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';

export const StyledTimelineItem = styled(TimelineItem)({
  '&:before': {
    display: 'none'
  }
});

export const StyledTimelineSeparator = styled(TimelineSeparator)(
  ({ theme }) => ({
    position: 'relative',
    '.arrow-down-icon': {
      position: 'absolute',
      bottom: 0,
      color: lighten(theme.palette.secondary.main, 0.7),
      fontSize: '5rem',
      transform: 'translateY(2rem)'
    }
  })
);

export const StyledTimelineConnector = styled(TimelineConnector)(
  ({ theme }) => ({
    backgroundColor: lighten(theme.palette.secondary.main, 0.7),
    width: 8
  })
);

export const StyledTimelineContent = styled(TimelineContent)({
  padding: '0 0 24px 24px'
});

export const StyledTimelineDot = styled(TimelineDot)(({ theme }) => ({
  backgroundColor: theme.palette.secondary.main,
  margin: 0,
  svg: {
    fontSize: '2rem'
  }
}));
