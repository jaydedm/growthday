'use client';

import { useGetChallengeProgress } from '@/api/challenges/get';
import { useJoinChallengeMutation } from '@/api/challenges/join';
import { ParentEntityItem } from '@/api/entities/types';
import { useGetSocialProof } from '@/api/social-proof/read';
import { PageTitle } from '@/components/page-title';
import { RenderHTML } from '@/libs/editor/html';
import { authStore } from '@/stores/auth-store';
import { Trans } from '@lingui/macro';
import LoadingButton from '@mui/lab/LoadingButton';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import { useState } from 'react';
import { v4 as uuidV4 } from 'uuid';
import ChevronRightOutlinedIcon from '@mui/icons-material/ChevronRightOutlined';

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

  const challengeStartTime = dayjs.tz(entity.startTime);

  const handleJoin = async () => {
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
      <Card sx={{ overflow: 'visible' }}>
        <CardContent>
          <Stack direction={{ xs: 'column', lg: 'row' }}>
            <Stack flex="1" direction="column">
              <Typography fontWeight={500} variant="h6" component="h2">
                {entity.title}
              </Typography>
              <RenderHTML color="text.secondary">
                {entity.description}
              </RenderHTML>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </>
  );
}
