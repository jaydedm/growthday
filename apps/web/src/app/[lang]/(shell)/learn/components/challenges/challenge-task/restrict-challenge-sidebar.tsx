'use client';
import { ParentEntityItem } from '@/api/entities/types';
import { useChallengeProgressId } from '@/app/[lang]/(shell)/learn/challenges/hooks/use-challenge-progress-id';
import { useJoinChallenge } from '@/app/[lang]/(shell)/learn/challenges/hooks/use-join-challenge';
import { PropsWithChildren } from 'react';
import { useGetChallengeProgress } from '@/api/challenges/get';
import { Box } from '@mui/material';
import zIndex from '@mui/material/styles/zIndex';
import { absoluteFill, centeredContent } from '@/utils/styles';
import LoadingButton from '@mui/lab/LoadingButton';
import { LockOutlined } from '@mui/icons-material';
import { Trans } from '@lingui/macro';

export type RestrictChallengeSidebarProps = {
  entity: ParentEntityItem;
  // Current progress id based on ref in url
  progressId?: string;
  // Any active progress id other than the one being browsed
  activeProgressId?: string;
};

export function RestrictChallengeSidebar({
  entity,
  progressId,
  children
}: PropsWithChildren<RestrictChallengeSidebarProps>) {
  const { handleJoin, isJoining: loadingJoin } = useJoinChallenge({
    entity
  });

  const currentProgressId = useChallengeProgressId(entity.id, progressId);

  const { data: progress, isLoading } =
    useGetChallengeProgress(currentProgressId);

  if (!progress) {
    return (
      // Lock sidebar if challenge not joined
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
          <LoadingButton
            startIcon={<LockOutlined />}
            loading={loadingJoin}
            onClick={handleJoin}
          >
            <Trans id="challenge.sidebar.join-to-unlock">
              Join Challenge to Unlock
            </Trans>
          </LoadingButton>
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

  return <>{children}</>;
}
