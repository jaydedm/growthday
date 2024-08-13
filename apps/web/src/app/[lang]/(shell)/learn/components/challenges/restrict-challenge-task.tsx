import { ParentEntityItem } from '@/api/entities/types';
import { useForceUpdate } from '@/hooks/use-force-update';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { absoluteFill, centeredContent } from '@/utils/styles';
import { Plural, Trans } from '@lingui/macro';
import { LockOutlined } from '@mui/icons-material';
import { Box, Typography, Button } from '@mui/material';
import useStableCallback from '@/hooks/use-stable-callback';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';
import { challengeUtils } from '../../utils/challenge-utils';
import { ListChallengeItem } from '@/api/challenges/types';
import { formatDuration } from '@/utils/format-duration';
import { useCurrentLocale } from '@/i18n';

export type ChallengeFutureStartProps = Pick<
  RestrictChallengeTaskProps,
  'challenge'
>;

function getTimeLeft(challenge: ChallengeFutureStartProps['challenge']) {
  const { secondsToStart } = challengeUtils(challenge as ListChallengeItem);
  return dayjs.duration({ seconds: secondsToStart });
}

export function ChallengeFutureStart({ challenge }: ChallengeFutureStartProps) {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft(challenge));
  const locale = useCurrentLocale();

  useEffect(() => {
    function updateTimer() {
      const newTimeLeft = getTimeLeft(challenge);
      setTimeLeft(newTimeLeft);

      if (newTimeLeft.asMilliseconds() <= 0) {
        return null;
      }

      // Calculate time until next update
      let delay;
      if (newTimeLeft.asDays() >= 1) {
        // Update at the start of the next day
        delay = dayjs().tz().endOf('day').diff(dayjs().tz()) + 1;
      } else if (newTimeLeft.asHours() >= 1) {
        // Update at the start of the next hour
        delay = dayjs().tz().endOf('hour').diff(dayjs().tz()) + 1;
      } else {
        // Update at the start of the next minute
        delay = dayjs().tz().endOf('minute').diff(dayjs().tz()) + 1;
      }

      return setTimeout(updateTimer, delay);
    }

    const timer = updateTimer();

    return () => {
      timer && clearTimeout(timer);
    };
  }, [challenge.startTime]);

  if (timeLeft.asMilliseconds() <= 0) {
    return null;
  }

  return <>{formatDuration(timeLeft.asSeconds(), locale)}</>;
}

export type RestrictChallengeTaskProps = {
  isJoined: boolean;
  onJoin(): void | Promise<void>;
  challenge: ParentEntityItem;
  allowAccessWhenLive: boolean;
};
export function RestrictChallengeTask({
  isJoined,
  onJoin,
  challenge,
  allowAccessWhenLive
}: RestrictChallengeTaskProps) {
  const [loading, setLoading] = useState(false);
  const forceUpdate = useForceUpdate();

  const { secondsToStart } = challengeUtils(challenge as ListChallengeItem);
  const timeToStart = dayjs
    .duration({ seconds: secondsToStart })
    .asMilliseconds();

  // Refresh component after challenge start time
  useEffect(() => {
    if (timeToStart > 0) {
      const timer = setTimeout(forceUpdate, timeToStart);
      return () => clearTimeout(timer);
    }
  }, [timeToStart, forceUpdate]);

  const lingui = useLingui();
  const handleJoin = useStableCallback(async () => {
    setLoading(true);
    try {
      await onJoin();
    } catch {
      snackbarStore.set.create(
        'error',
        lingui.i18n.t('error.something-went-wrong')
      );
    } finally {
      setLoading(false);
    }
  });

  const getLockMessage = () => {
    if (timeToStart > 0) {
      return (
        <Button startIcon={<LockOutlined />} disabled>
          <Trans id="challenge.future-start.title">Unlocks in</Trans>
          &nbsp;
          <ChallengeFutureStart challenge={challenge} />
        </Button>
      );
    } else if (!isJoined) {
      return (
        <LoadingButton
          startIcon={<LockOutlined />}
          loading={loading}
          onClick={handleJoin}
        >
          <Trans id="challenge.task.join-to-unlock">
            Join Challenge to Unlock
          </Trans>
        </LoadingButton>
      );
    }

    return null;
  };

  if ((allowAccessWhenLive || isJoined) && timeToStart <= 0) {
    return null;
  }

  return (
    <Box borderRadius="inherit" sx={absoluteFill}>
      <Box
        sx={{
          ...absoluteFill,
          ...centeredContent,
          zIndex: 2,
          backdropFilter: 'blur(8px)',
          borderRadius: 'inherit',
          flexDirection: 'column',
          gap: 2
        }}
      >
        {getLockMessage()}
      </Box>
    </Box>
  );
}
