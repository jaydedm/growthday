'use client';

import { useGetChallengeProgress } from '@/api/challenges/get';
import { useJoinChallengeMutation } from '@/api/challenges/join';
import { ParentEntityItem } from '@/api/entities/types';
import { useGetSocialProof } from '@/api/social-proof/read';
import { ChallengeCompletedOn } from './challenge-completed-on';
import { ChallengeCoin } from './challenge-coin';
import { ChallengeProgressBar } from './challenge-progress-bar';
import { ChallengeSocialProof } from './challenge-social-proof';
import { challengeUtils } from '../../utils/challenge-utils';
import { PageTitle } from '@/components/page-title';
import { RenderHTML } from '@/libs/editor/html';
import { authStore } from '@/stores/auth-store';
import { Trans } from '@lingui/macro';
import LoadingButton from '@mui/lab/LoadingButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import { useState } from 'react';
import { v4 as uuidV4 } from 'uuid';
import Paper from '@mui/material/Paper';
import { ChallengeDays } from './challenge-days';
import { usePathname, useRouter } from 'next/navigation';
import { ChallengeUnlocksIn } from './challenge-unlocks-in';

export type ChallengeViewProps = {
  entity: ParentEntityItem;
  progressId?: string;
};

export function ChallengeView({
  entity,
  progressId: progressIdProp
}: ChallengeViewProps) {
  const [progressId, setProgressId] = useState(progressIdProp);
  const userId = authStore.useTracked.userId();
  const { data: progress, isLoading } = useGetChallengeProgress(progressId);
  const { data: socialProof } = useGetSocialProof(entity.slugId);
  const { mutateAsync: joinChallenge, isPending } = useJoinChallengeMutation();
  const {
    totalDaysCount,
    totalTasksCount,
    completedTasksCount,
    isInFuture,
    secondsToStart,
    isComplete,
    completeOrEndTime
  } = challengeUtils(entity, progress);

  const challengeStartTime = dayjs.tz(entity.startTime);
  const isSignedIn = authStore.useTracked.isSignedIn();
  const router = useRouter();
  const pathname = usePathname();

  const handleJoin = async () => {
    if (!isSignedIn) {
      router.push('/sign-in');
      return;
    }
    let startTime = dayjs.tz();

    if (challengeStartTime.isAfter(startTime)) {
      startTime = challengeStartTime;
    }

    const endTime = dayjs
      .tz(startTime)
      .add(entity.children.entities.length, 'days')
      .subtract(1, 'milliseconds');

    const children = entity.children.entities.map((day, index) => ({
      id: uuidV4(),
      startTime: startTime.add(index, 'days').toISOString(),
      completeTime: null,
      entityId: day.slugId,
      coinsEarned: 0,
      children: day.children.entities.map((task) => ({
        id: uuidV4(),
        completeTime: null,
        entityId: task.slugId
      }))
    }));

    const newProgress = await joinChallenge({
      entityId: entity.slugId,
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      coinsEarned: 0,
      owner: userId,
      completeTime: null,
      children
    });

    setProgressId(newProgress.id);
    router.replace(`${pathname}?ref=${newProgress.id}`);
    router.refresh();
  };

  return (
    <>
      <Stack
        flexWrap="wrap"
        justifyContent={{ xs: 'flex-start', md: 'space-between' }}
        alignItems={{ xs: 'stretch', sm: 'flex-start' }}
        direction={{ xs: 'column', md: 'row' }}
      >
        <PageTitle title={entity.title} />
        {!isLoading && (!progress || isComplete) && (
          <LoadingButton
            variant={isComplete ? 'outlined' : 'contained'}
            loading={isPending}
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
        {isComplete && completeOrEndTime ? (
          // Display the date when the challenge was completed
          <ChallengeCompletedOn
            completeOrEndTime={completeOrEndTime}
            color="inherit"
          />
        ) : (
          isInFuture && (
            // This block renders when the challenge will start in the future
            <ChallengeUnlocksIn
              secondsToStart={secondsToStart}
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
              <ChallengeCoin /> {progress.coinsEarned}
            </Typography>
          </Paper>
        </Stack>
      )}
      <ChallengeDays
        entity={entity}
        progress={progress}
        handleJoin={handleJoin}
      />
    </>
  );
}
