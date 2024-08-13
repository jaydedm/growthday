import { ParentEntityItem } from '@/api/entities/types';
import {
  Box,
  Tabs,
  Tab,
  Card,
  Typography,
  styled,
  tabsClasses,
  Chip
} from '@mui/material';
import { ChallengeDayProgress } from '@/__generated__/API';
import { Trans } from '@lingui/react';

export type ChallengeDayTabs = {
  tab: number;
  onChange(newTab: number): void;
  days: ParentEntityItem['children']['entities'];
  progressMap: Record<ParentEntityItem['slugId'], ChallengeDayProgress>;
};

const StyledTabs = styled(Tabs)(() => ({
  [`.${tabsClasses.indicator}`]: {
    display: 'none'
  }
}));

export function ChallengeDayTabs({
  tab,
  onChange,
  days,
  progressMap
}: ChallengeDayTabs) {
  const handleChange = (_: any, newValue: number) => {
    onChange(newValue);
  };

  return (
    <Box>
      <StyledTabs
        variant="scrollable"
        scrollButtons
        allowScrollButtonsMobile
        value={tab}
        onChange={handleChange}
      >
        {days.map((day, index) => {
          const completedTasks =
            progressMap[day.slugId]?.children?.filter(
              (child) => !!child?.completeTime
            )?.length ?? 0;

          const isActive = index === tab;
          return (
            <Tab
              key={day.slugId}
              disableRipple
              label={
                <Card
                  elevation={!isActive ? 0 : undefined}
                  sx={[
                    !isActive && {
                      background: 'transparent',
                      boxShadow: 'none'
                    },
                    {
                      width: 200,
                      height: '100%',
                      transition: 'background-color 300ms'
                    }
                  ]}
                >
                  <Box
                    height="100%"
                    display="flex"
                    flexDirection="column"
                    alignItems="center"
                    justifyContent="center"
                    py={2}
                    px={1}
                  >
                    <Typography
                      variant="body1"
                      component="div"
                      align="center"
                      gutterBottom
                    >
                      {day.title}
                    </Typography>
                    <Chip
                      sx={[
                        !isActive && {
                          background: 'transparent'
                        }
                      ]}
                      label={
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          align="center"
                        >
                          {completedTasks}{' '}
                          <Trans id="challenge.header.task-count">of</Trans>{' '}
                          {day.children.entities.length}
                        </Typography>
                      }
                    ></Chip>
                  </Box>
                </Card>
              }
            />
          );
        })}
      </StyledTabs>
    </Box>
  );
}
