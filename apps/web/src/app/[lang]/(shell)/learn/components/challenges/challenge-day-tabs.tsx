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
import { CheckCircle } from '@mui/icons-material';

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

          const totalTasks = day.children.entities.length;
          const isActive = index === tab;
          const isComplete = completedTasks === totalTasks;

          return (
            <Tab
              key={day.slugId}
              disableRipple
              sx={{ px: 1 }}
              label={
                <Card
                  elevation={!isActive ? 0 : undefined}
                  sx={[
                    !isActive && {
                      background: 'transparent',
                      boxShadow: 'none',
                      opacity: 0.5
                    },
                    {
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
                    p={2}
                  >
                    <Typography variant="subtitle2" align="center" gutterBottom>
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
                        <Box
                          display="flex"
                          flexDirection={'row'}
                          alignItems={'center'}
                          gap={0.5}
                        >
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            align="center"
                          >
                            <Trans id="challenge.days-header.task-count">
                              {completedTasks} of {day.children.entities.length}
                            </Trans>
                          </Typography>
                          {isComplete && (
                            <CheckCircle color="success" fontSize="inherit" />
                          )}
                        </Box>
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
