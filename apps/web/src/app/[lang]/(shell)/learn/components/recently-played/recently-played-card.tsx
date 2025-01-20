'use client';

import { useAuthStore } from '@/stores/auth-store-provider';
import { useLingui } from '@lingui/react';
import { linearProgressClasses } from '@mui/material';
import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import { alpha, styled } from '@mui/material/styles';
import { useQueryClient } from '@tanstack/react-query';
import { orderBy } from 'lodash-es';
import { useEffect, useMemo } from 'react';
import { getRecentlyPlayedQueryKey } from '../../api/recently-played/query-options';
import { RecentlyPlayedItem } from '../../api/recently-played/types';
import { EntityCard } from '../entities/entity-card';

export type RecentlyPlayedCardProps = {
  item: RecentlyPlayedItem;
  index: number;
};

const StyledLinearProgress = styled(LinearProgress)(({ theme }) => ({
  borderRadius: 8,
  height: 4,
  position: 'relative',
  [`&.${linearProgressClasses.root}`]: {
    backgroundColor: alpha(theme.palette.common.white, 0.5)
  },
  [`& .${linearProgressClasses.bar}`]: {
    backgroundColor: theme.palette.common.white
  }
}));

const StyledBox = styled(Box)(({ theme }) => ({
  position: 'absolute',
  left: 0,
  bottom: 0,
  right: 0,
  height: 24,
  zIndex: 1,
  padding: theme.spacing(1.25, 1),
  background: `linear-gradient(to bottom, transparent, ${alpha(
    theme.palette.common.black,
    0.5
  )})`
}));

export function RecentlyPlayedCard({ item, index }: RecentlyPlayedCardProps) {
  const queryClient = useQueryClient();
  const { i18n } = useLingui();
  const authStore = useAuthStore();
  const userId = authStore.useTracked.userId();

  const childEntity = useMemo(
    () =>
      Array.isArray(item.children) && item.children.length
        ? orderBy(item.children, 'lastPlayedAt', 'desc')[0]
        : undefined,
    [item]
  );

  const playbackPercentage = item.playbackPercentage ?? 0; // Default to 0 if undefined
  const rootEntityId = childEntity?.entityId ? item.entityId : null;
  const id = childEntity?.entityId ? childEntity.entityId : item.entityId;

  // Cache data into the queryClient for future requests
  useEffect(() => {
    if (item) {
      const queryKey = getRecentlyPlayedQueryKey(userId ?? '', {
        entityId: item.entityId
      });
      queryClient.setQueryData<RecentlyPlayedItem>(
        queryKey,
        item as RecentlyPlayedItem
      );
    }
  }, [userId, queryClient, item]);

  return (
    <EntityCard
      key={id}
      entity={{
        title: id,
        entityType: item.entityType,
        images: (item.images as any) || [],
        id,
        rootEntityId,
        order: index
      }}
    >
      <StyledBox>
        <StyledLinearProgress
          aria-label={i18n.t({
            id: 'learn.recentlyPlayedProgress',
            message: '{playbackPercentage}% completed',
            values: { playbackPercentage }
          })}
          variant="determinate"
          value={playbackPercentage}
        />
      </StyledBox>
    </EntityCard>
  );
}
