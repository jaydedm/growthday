import { useCurrentLocale } from '@/i18n';
import { formatNumber } from '@/utils/format-number';
import { Plural, Trans } from '@lingui/macro';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import Stack, { StackProps } from '@mui/material/Stack';
import Typography, { TypographyProps } from '@mui/material/Typography';

export type ChallengeSocialProofProps = StackProps & {
  totalDaysCount: number;
  joinCount: number;
  variant?: 'short' | 'long';
  textVariant?: TypographyProps['variant'];
  textColor?: TypographyProps['color'];
};

export function ChallengeSocialProof({
  totalDaysCount,
  joinCount,
  variant = 'long',
  textVariant = 'body2',
  textColor = 'inherit',
  ...stackProps
}: ChallengeSocialProofProps) {
  const locale = useCurrentLocale();
  const formattedJoinCount = formatNumber(joinCount ?? 0, locale);
  return (
    <Stack spacing={2} {...stackProps}>
      {/* Display the total number of days for the challenge */}
      <Typography whiteSpace="nowrap" variant={textVariant} color={textColor}>
        <AccessTimeIcon
          sx={{
            fontSize: textVariant === 'caption' ? 15 : 18,
            verticalAlign: 'text-top'
          }}
        />{' '}
        {variant === 'short' ? (
          <Plural
            id="challenge.daysCount"
            value={totalDaysCount}
            other="# days"
            one="# day"
          />
        ) : (
          <Plural
            id="challenge.daysCountLong"
            value={totalDaysCount}
            other="# days challenge"
            one="# day challenge"
          />
        )}
      </Typography>
      {/* Display the number of participants who have joined the challenge */}
      <Typography whiteSpace="nowrap" variant={textVariant} color={textColor}>
        <PersonOutlineOutlinedIcon
          sx={{
            fontSize: textVariant === 'caption' ? 15 : 18,
            verticalAlign: 'text-top'
          }}
        />{' '}
        <Trans id="challenge.joinedCount">{formattedJoinCount} joined</Trans>
      </Typography>
    </Stack>
  );
}
