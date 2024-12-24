'use client';

import { useGetChallengeProgress } from '@/api/challenges/get';
import { ParentEntityItem } from '@/api/entities/types';
import { useGetSocialProof } from '@/api/social-proof/read';
import { useSearchParams } from 'next/navigation';
import { useChallengeProgressId } from '../../challenges/hooks/use-challenge-progress-id';
import { challengesStore } from '@/stores/challenges-store';
import { useRef } from 'react';
import { ChallengeAutoJoin } from './challenge-auto-join';
import { GrowthCoinIcon } from '@/assets/icons/growth-coins/growth-coin';
import { PageTitle } from '@/components/page-title';
import { RenderHTML } from '@/libs/editor/html';
import { Trans } from '@lingui/macro';
import LoadingButton from '@mui/lab/LoadingButton';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { challengeUtils } from '../../utils/challenge-utils';
import { ChallengeCompletedOn } from './challenge-completed-on';
import { ChallengeDays } from './challenge-days';
import { ChallengeProgressBar } from './challenge-progress-bar';
import { ChallengeSocialProof } from './challenge-social-proof';
import { ChallengeUnlocksIn } from './challenge-unlocks-in';
import { ChallengeWelcomeModal } from './challenge-welcome-modal';
import { useJoinChallenge } from '../../challenges/hooks/use-join-challenge';

export type ChallengeViewProps = {
  entity: ParentEntityItem;
  // Current progress id based on ref in url
  progressId?: string;
  // Any active progress id other than the one being browsed
  activeProgressId?: string;
};

export function ChallengeView({
  entity,
  progressId,
  activeProgressId
}: ChallengeViewProps) {
  useRef(challengesStore.set.setProgressId(entity.id, progressId));

  const { handleJoin, isJoining } = useJoinChallenge({ entity });

  const currentProgressId = useChallengeProgressId(entity.id, progressId);

  const { data: progress, isLoading } =
    useGetChallengeProgress(currentProgressId);

  const { data: socialProof } = useGetSocialProof(entity.id);

  const searchParams = useSearchParams();

  const shouldAutoJoin = searchParams.get('join') === 'true';

  const {
    totalDaysCount,
    totalTasksCount,
    completedTasksCount,
    isInFuture,
    startTime,
    isComplete,
    completionTime
  } = challengeUtils(entity, progress);

  const canJoin =
    !isLoading && (!progress || (isComplete && !activeProgressId));

  return (
    <>
      <ChallengeAutoJoin
        entity={entity}
        canJoin={canJoin}
        shouldAutoJoin={shouldAutoJoin}
      />
      <Stack
        flexWrap="wrap"
        justifyContent={{ xs: 'flex-start', md: 'space-between' }}
        alignItems={{ xs: 'stretch', sm: 'flex-start' }}
        direction={{ xs: 'column', md: 'row' }}
      >
        <PageTitle title={entity.title} />
        {!shouldAutoJoin && canJoin && (
          <LoadingButton
            variant={isComplete ? 'outlined' : 'contained'}
            loading={isJoining}
            onClick={handleJoin}
            sx={{ whiteSpace: 'nowrap', marginTop: { md: '-5px!important' } }}
          >
            {isComplete ? (
              <Trans id="challenge.retakeChallenge">Retake Challenge</Trans>
            ) : (
              <Trans id="challenge.joinChallenge">Join Challenge</Trans>
            )}
          </LoadingButton>
        )}
      </Stack>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={{ xs: 1, md: 2 }}>
        {isComplete && completionTime ? (
          // Display the date when the challenge was completed
          <ChallengeCompletedOn
            completionTime={completionTime}
            color="inherit"
          />
        ) : (
          isInFuture && (
            // This block renders when the challenge will start in the future
            <ChallengeUnlocksIn
              startTime={startTime.toISOString()}
              color="inherit"
            />
          )
        )}
        <ChallengeSocialProof
          totalDaysCount={totalDaysCount}
          joinCount={socialProof?.joinCount ?? 0}
          direction={{ xs: 'column', md: 'row' }}
          spacing={{ xs: 1, md: 2 }}
        />
      </Stack>
      <RenderHTML>{entity.description}</RenderHTML>
      {progress && (
        <Stack spacing={2}>
          {/* Render a linear progress bar showing the percentage of tasks completed */}
          <ChallengeProgressBar
            totalTasksCount={totalTasksCount}
            completedTasksCount={completedTasksCount}
            maxWidth={280}
            showCount
            progressColor="primary"
          />
          {/* Display the number of coins earned out of the total */}
          <Paper sx={{ py: '2px', px: '6px', borderRadius: 8 }}>
            <Typography whiteSpace="nowrap" variant="body2" fontWeight={600}>
              <GrowthCoinIcon sx={{ fontSize: 18, verticalAlign: 'sub' }} />{' '}
              {progress.coinsEarned}
            </Typography>
          </Paper>
        </Stack>
      )}
      <ChallengeDays
        entity={entity}
        progress={progress}
        handleJoin={handleJoin}
      />
      <ChallengeWelcomeModal challenge={entity} />
    </>
  );
}
