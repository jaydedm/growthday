import { Trans } from '@lingui/macro';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import Typography, { TypographyProps } from '@mui/material/Typography';
import dayjs from 'dayjs';

export type ChallengeCompletedOnProps = TypographyProps & {
  completeOrEndTime: string;
};

export function ChallengeCompletedOn({
  completeOrEndTime,
  variant = 'body2',
  color = 'inherit',
  ...typographyProps
}: ChallengeCompletedOnProps) {
  return (
    <Typography
      whiteSpace="nowrap"
      {...typographyProps}
      variant={variant}
      color={color}
    >
      <AccessTimeIcon sx={{ fontSize: 15, verticalAlign: 'text-top' }} />{' '}
      <Trans id="challenge.completedTime">
        Completed {dayjs.tz(completeOrEndTime).format('MMM DD, YYYY')}
      </Trans>
    </Typography>
  );
}
