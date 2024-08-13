'use client';

import { useGetChallengeProgress } from '@/api/challenges/get';
import { useJoinChallengeMutation } from '@/api/challenges/join';
import { ParentEntityItem } from '@/api/entities/types';
import { useGetSocialProof } from '@/api/social-proof/read';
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
import ChevronRightOutlinedIcon from '@mui/icons-material/ChevronRightOutlined';
import Paper from '@mui/material/Paper';
import { ChallengeDays } from './challenge-days';
import { useRouter } from 'next/navigation';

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
  const { totalDaysCount, totalTasksCount, completedTasksCount } =
    challengeUtils(entity, progress);

  const challengeStartTime = dayjs.tz(entity.startTime);
  const isSignedIn = authStore.useTracked.isSignedIn();
  const router = useRouter();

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
  };

  return (
    <>
      <Stack justifyContent="space-between" alignItems="flex-start">
        <PageTitle title={entity.title} />
        {!isLoading && !progress && (
          <LoadingButton
            endIcon={<ChevronRightOutlinedIcon />}
            loading={isPending}
            onClick={handleJoin}
            sx={{ whiteSpace: 'nowrap' }}
          >
            <Trans id="challenge.joinChallenge">Join Challenge</Trans>
          </LoadingButton>
        )}
      </Stack>
      <ChallengeSocialProof
        totalDaysCount={totalDaysCount}
        joinCount={socialProof?.joinCount ?? 0}
      />
      <RenderHTML>{entity.description}</RenderHTML>
      {progress && (
        <Stack whiteSpace="nowrap" spacing={2}>
          {/* Render a linear progress bar showing the percentage of tasks completed */}
          <ChallengeProgressBar
            totalTasksCount={totalTasksCount}
            completedTasksCount={completedTasksCount}
            maxWidth={280}
            showCount
          />
          {/* Display the number of coins earned out of the total */}
          <Paper sx={{ py: '2px', px: '6px', borderRadius: 8 }}>
            <Typography variant="body2" fontWeight={600}>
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
