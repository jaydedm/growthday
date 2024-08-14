import { useCurrentLocale } from '@/i18n';
import { formatDuration } from '@/utils/format-duration';
import { Trans } from '@lingui/macro';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Typography, { TypographyProps } from '@mui/material/Typography';

export type ChallengeUnlocksInProps = TypographyProps & {
  secondsToStart: number;
};

export function ChallengeUnlocksIn({
  secondsToStart,
  variant = 'body2',
  color = 'secondary.light',
  ...typographyProps
}: ChallengeUnlocksInProps) {
  const locale = useCurrentLocale();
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
        Unlocks in {formatDuration(secondsToStart, locale)}
      </Trans>
    </Typography>
  );
}
