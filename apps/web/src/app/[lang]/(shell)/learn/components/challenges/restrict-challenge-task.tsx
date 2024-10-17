import { ParentEntityItem } from '@/api/entities/types';
import { PropsWithChildren, useMemo, useState } from 'react';
import { absoluteFill, centeredContent } from '@/utils/styles';
import { Trans } from '@lingui/macro';
import { LockOutlined } from '@mui/icons-material';
import { Box, Button } from '@mui/material';
import useStableCallback from '@/hooks/use-stable-callback';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';
import { ChallengeTaskProps } from '@/app/[lang]/(shell)/learn/components/challenges/challenge-task';
import zIndex from '@mui/material/styles/zIndex';
import {
  ChallengeRestrictionType,
  useRestrictionState
} from '@/app/[lang]/(shell)/learn/utils/challenge-restriction';
import { ChallengeUnlocksIn } from '@/app/[lang]/(shell)/learn/components/challenges/challenge-unlocks-in';

export type RestrictChallengeTaskProps = {
  onJoin(): void | Promise<void>;
  challenge: ParentEntityItem;
} & Pick<
  ChallengeTaskProps,
  'dayIndex' | 'taskIndex' | 'challengeProgress' | 'dayProgress'
>;

export function RestrictChallengeTask({
  onJoin,
  challenge,
  challengeProgress,
  dayProgress,
  dayIndex,
  taskIndex,
  children
}: PropsWithChildren<RestrictChallengeTaskProps>) {
  const [loading, setLoading] = useState(false);
  const challengeRestriction = useRestrictionState(
    challenge,
    challengeProgress,
    dayIndex,
    dayProgress,
    taskIndex
  );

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

  const lockMessage = useMemo(() => {
    if (
      challengeRestriction.type === ChallengeRestrictionType.LOCKED_DAY ||
      challengeRestriction.type === ChallengeRestrictionType.NOT_STARTED
    ) {
      return (
        <Button
          disabled
          sx={(theme) => ({
            '&.Mui-disabled': {
              // Figma state
              backgroundColor: theme.palette.grey[300],
              color: theme.palette.common.black
            }
          })}
        >
          <ChallengeUnlocksIn
            color={'inherit'}
            secondsToStart={challengeRestriction.timeToUnlock.asSeconds()}
          />
        </Button>
      );
    } else if (
      challengeRestriction.type === ChallengeRestrictionType.NOT_JOINED
    ) {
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
  }, [challengeRestriction, handleJoin, loading]);

  const isLocked = challengeRestriction.type !== ChallengeRestrictionType.NONE;

  if (!isLocked) {
    return <>{children}</>;
  }

  return (
    <>
      <Box
        sx={{
          ...absoluteFill,
          ...centeredContent,
          zIndex: zIndex.mobileStepper,
          backdropFilter: 'blur(8px)',
          borderRadius: 'inherit',
          flexDirection: 'column',
          gap: 2
        }}
      >
        {lockMessage}
      </Box>
      {/* @ts-ignore */}
      <Box
        // Needs to be set to an empty string for React to work with native inert attribute
        // Refer: https://github.com/facebook/react/issues/17157
        inert={''}
        tabIndex={-1}
        sx={{
          pointerEvents: 'none',
          userSelect: 'none'
        }}
      >
        {children}
      </Box>
    </>
  );
}
