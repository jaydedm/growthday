import { ParentEntityItem } from '@/api/entities/types';
import {
  Box,
  Tabs,
  Tab,
  Card,
  Typography,
  tabsClasses,
  Chip,
  buttonClasses
} from '@mui/material';
import { ChallengeDayProgress } from '@/__generated__/API';
import { Trans } from '@lingui/macro';

export type ChallengeDayTabs = {
  tab: number;
  onChange(newTab: number): void;
  days: ParentEntityItem['children']['entities'];
  progressMap: Record<ParentEntityItem['slugId'], ChallengeDayProgress>;
};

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
      <Tabs
        variant="scrollable"
        allowScrollButtonsMobile
        value={tab}
        centered
        onChange={handleChange}
        sx={{
          [`.${tabsClasses.indicator}`]: {
            display: 'none'
          },
          [`.${tabsClasses.scrollButtons}.${buttonClasses.disabled}`]: {
            opacity: 0.3
          }
        }}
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
                      width: 225,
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
                    px={3}
                  >
                    <Typography
                      variant="body2"
                      fontWeight={'bold'}
                      component="div"
                      align="center"
                      gutterBottom
                    >
                      {day.title}
                    </Typography>
                    <Chip
                      size="small"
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
                          <Trans id="challenge.days-header.task-count">
                            {completedTasks} of {day.children.entities.length}
                          </Trans>
                        </Typography>
                      }
                    ></Chip>
                  </Box>
                </Card>
              }
            />
          );
        })}
      </Tabs>
    </Box>
  );
}
