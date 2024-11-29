import { Trans } from '@lingui/macro';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import Typography, { TypographyProps } from '@mui/material/Typography';
import dayjs from 'dayjs';

export type ChallengeCompletedOnProps = TypographyProps & {
  completionTime: string;
};

export function ChallengeCompletedOn({
  completionTime,
  variant = 'body2',
  color = 'inherit',
  ...typographyProps
}: ChallengeCompletedOnProps) {
  const formattedCompletionTime = dayjs
    .tz(completionTime)
    .format('MMM DD, YYYY');
  return (
    <Typography
      whiteSpace="nowrap"
      {...typographyProps}
      variant={variant}
      color={color}
    >
      <AccessTimeIcon sx={{ fontSize: 15, verticalAlign: 'text-top' }} />{' '}
      <Trans id="challenge.completedTime">
        Completed {formattedCompletionTime}
      </Trans>
    </Typography>
  );
}
