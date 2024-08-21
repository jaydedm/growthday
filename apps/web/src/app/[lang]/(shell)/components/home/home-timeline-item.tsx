'use client';

import { CheckCircle, RadioButtonUnchecked } from '@mui/icons-material';
import TimelineConnector, {
  timelineConnectorClasses
} from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot, { timelineDotClasses } from '@mui/lab/TimelineDot';
import TimelineItem, { timelineItemClasses } from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import Checkbox, { checkboxClasses } from '@mui/material/Checkbox';
import { styled } from '@mui/material/styles';
import { ReactNode } from 'react';

const StyledTimelineItem = styled(TimelineItem)({
  [`&.${timelineItemClasses.root}`]: {
    '&:before': {
      content: 'none'
    }
  }
});

const StyledTimelineDot = styled(TimelineDot)(({ theme }) => ({
  [`&.${timelineDotClasses.root}`]: {
    padding: 0,
    backgroundColor: theme.palette.background.paper,
    margin: '8px 0'
  }
}));

const StyledCheckbox = styled(Checkbox)(({ theme }) => ({
  [`&.${checkboxClasses.root}`]: {
    padding: 0,
    margin: -4
  }
}));

const StyledTimelineConnector = styled(TimelineConnector)(({ theme }) => ({
  [`&.${timelineConnectorClasses.root}`]: {
    backgroundColor: 'transparent',
    backgroundImage: `linear-gradient(to bottom, ${theme.palette.action.disabled} 30%, transparent 30%)`,
    backgroundSize: '100% 12px'
  }
}));

type HomeTimelineItemProps = {
  children?: ReactNode;
  active?: boolean;
};

export function HomeTimelineItem({ children, active }: HomeTimelineItemProps) {
  return (
    <StyledTimelineItem>
      <TimelineSeparator>
        <StyledTimelineDot
          variant="outlined"
          color={active ? 'secondary' : undefined}
        >
          <StyledCheckbox
            size="large"
            icon={<RadioButtonUnchecked sx={{ opacity: 0 }} />}
            checkedIcon={<CheckCircle />}
            color="secondary"
          />
        </StyledTimelineDot>
        <StyledTimelineConnector />
      </TimelineSeparator>
      <TimelineContent sx={{ maxWidth: 'calc(100% - 32px)' }}>
        {children}
      </TimelineContent>
    </StyledTimelineItem>
  );
}
