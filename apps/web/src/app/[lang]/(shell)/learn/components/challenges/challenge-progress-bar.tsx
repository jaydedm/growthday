import { useLingui } from '@lingui/react';
import LinearProgress, {
  LinearProgressProps
} from '@mui/material/LinearProgress';
import Stack, { StackProps } from '@mui/material/Stack';
import Typography, { TypographyProps } from '@mui/material/Typography';

export type ChallengeProgressBarProps = StackProps & {
  totalTasksCount: number;
  completedTasksCount: number;
  showCount?: boolean;
  textVariant?: TypographyProps['variant'];
  textColor?: TypographyProps['color'];
  progressColor?: LinearProgressProps['color'];
};

export function ChallengeProgressBar({
  completedTasksCount,
  totalTasksCount,
  showCount,
  textVariant = 'body2',
  textColor = 'inherit',
  progressColor = 'secondary',
  ...stackProps
}: ChallengeProgressBarProps) {
  const { i18n } = useLingui();

  const progressInPercentage =
    totalTasksCount > 0 ? (completedTasksCount / totalTasksCount) * 100 : 0;

  return (
    <Stack
      whiteSpace="nowrap"
      width="100%"
      alignItems="center"
      justifyContent="space-between"
      {...stackProps}
    >
      {/*Render a linear progress bar showing the percentage of tasks completed */}
      <LinearProgress
        sx={{
          width: '100%',
          backgroundColor: 'grey.500',
          borderRadius: 1,
          flex: 1
        }}
        variant="determinate"
        aria-label={i18n.t({
          id: 'challenge.progressAriaLabel',
          message:
            '{completedTasksCount} out of {totalTasksCount} tasks completed',
          values: {
            totalTasksCount,
            completedTasksCount
          }
        })}
        value={progressInPercentage}
        color={progressInPercentage === 100 ? 'success' : progressColor}
      />
      {showCount && (
        // Display the number of tasks completed out of the total when the challenge is complete
        <Typography variant={textVariant} color={textColor}>
          {completedTasksCount}/{totalTasksCount}
        </Typography>
      )}
    </Stack>
  );
}
