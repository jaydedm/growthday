'use client';

import { EntityType } from '@/__generated__/API';
import { EntityItem } from '@/api/entities/types';
import {
  getRecentlyPlayedQueryKey,
  getRecentlyPlayedVariables,
  RecentlyPlayedFilterInput
} from './query-options';
import { RecentlyPlayedItem } from './types';
import { useAuthStore } from '@/stores/auth-store-provider';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { keyBy } from 'lodash-es';
import round from 'lodash-es/round';
import { useGetRecentlyPlayed } from './get';

type UpdateRecentlyPlayedInput = {
  entityId: string;
  entityType: EntityType;
  parentEntityId?: string;
  childrenEntityIds?: string[];
  images: EntityItem['images'];
};

function calculateParentPlaybackProgress(
  playbackPercentage: number = 0,
  input: RecentlyPlayedItem | undefined | null,
  lastPlayedAt: string,
  {
    childrenEntityIds = [],
    entityId
  }: Pick<UpdateRecentlyPlayedInput, 'childrenEntityIds' | 'entityId'>
) {
  const inputChildrenMap = keyBy(
    Array.isArray(input?.children) ? input.children : [],
    'entityId'
  );

  const startOfTimeAt = new Date(0).toISOString();

  const updatedChildren = childrenEntityIds.map((id) => {
    let child = inputChildrenMap[id];

    if (!child) {
      child = {
        entityId: id,
        lastPlayedAt: startOfTimeAt,
        playbackPercentage: 0,
        completeTime: null
      };
    }

    if (id === entityId) {
      return {
        ...child,
        playbackPercentage,
        lastPlayedAt
      };
    }

    return child;
  });

  const totalProgressPercentage = updatedChildren.reduce((total, item) => {
    return total + (item?.playbackPercentage ?? 0);
  }, 0);

  const averagePlaybackPercentage = round(
    totalProgressPercentage / (updatedChildren.length || 1),
    2
  );

  return {
    averagePlaybackPercentage,
    updatedChildren
  };
}

export function useUpdateRecentlyPlayed({
  childrenEntityIds,
  parentEntityId,
  entityId,
  entityType,
  images
}: UpdateRecentlyPlayedInput) {
  const authStore = useAuthStore();
  const owner = authStore.useTracked.userId();
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const filterInput: RecentlyPlayedFilterInput = {
    parentEntityId,
    entityId
  };
  const variables = getRecentlyPlayedVariables(filterInput);
  const queryKey = getRecentlyPlayedQueryKey(filterInput);
  const { data: recentPlayed } = useGetRecentlyPlayed(filterInput);

  return useMutation({
    async mutationFn(playbackPercentage: number) {
      if (!owner) return null;

      const lastPlayedAt = new Date().toISOString();

      const input = {
        lastPlayedAt,
        entityId: variables.entityId,
        entityType,
        images
      } as Parameters<
        | typeof graphqlClient.models.RecentlyPlayed.update
        | typeof graphqlClient.models.RecentlyPlayed.create
      >[0];

      if (parentEntityId) {
        const { updatedChildren, averagePlaybackPercentage } =
          calculateParentPlaybackProgress(
            playbackPercentage,
            recentPlayed,
            lastPlayedAt,
            {
              childrenEntityIds,
              entityId
            }
          );
        input.playbackPercentage = averagePlaybackPercentage;
        input.children = updatedChildren as any;
      } else {
        input.playbackPercentage = playbackPercentage;
        input.children = [];
      }

      if (recentPlayed) {
        input.id = recentPlayed.id;
        const response = await graphqlClient.models.RecentlyPlayed.update(
          input as Parameters<
            typeof graphqlClient.models.RecentlyPlayed.update
          >[0]
        );
        if (response.errors?.length) {
          throw response.errors;
        }
        return response.data;
      } else {
        input.owner = owner;
        const response = await graphqlClient.models.RecentlyPlayed.create(
          input as Parameters<
            typeof graphqlClient.models.RecentlyPlayed.create
          >[0]
        );
        if (response.errors?.length) {
          throw response.errors;
        }
        return response.data;
      }
    },
    onSuccess: (updatedRecentlyPlayed) => {
      if (updatedRecentlyPlayed) {
        try {
          queryClient.setQueryData<RecentlyPlayedItem>(
            queryKey,
            updatedRecentlyPlayed as RecentlyPlayedItem
          );
        } catch {}
      }
      queryClient.invalidateQueries({
        queryKey,
        refetchType: 'none'
      });
    }
  });
}
