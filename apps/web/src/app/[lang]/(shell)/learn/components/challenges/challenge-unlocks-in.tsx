import { Trans } from '@lingui/macro';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Typography, { TypographyProps } from '@mui/material/Typography';
import { CountdownTimer } from '@/components/countdown-timer';
import { useMemo } from 'react';
import dayjs from 'dayjs';

export type ChallengeUnlocksInProps = TypographyProps & {
  startTime: dayjs.ConfigType;
};

export function ChallengeUnlocksIn({
  startTime,
  variant = 'body2',
  color = 'secondary.light',
  ...typographyProps
}: ChallengeUnlocksInProps) {
  return (
    // Display the time remaining until the challenge unlocks
    <Typography
      whiteSpace="nowrap"
      {...typographyProps}
      variant={variant}
      color={color}
    >
      <LockOutlinedIcon sx={{ fontSize: 15, verticalAlign: 'text-top' }} />{' '}
      <Trans id="challenge.locked">
        Unlocks in <CountdownTimer time={startTime} />
      </Trans>
    </Typography>
  );
}
