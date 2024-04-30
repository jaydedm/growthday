import { authStore } from '@/stores/auth-store';
import { createQueryKey } from '@/utils/create-query-key';
import { roundOff } from '@/utils/round-off';
import { useQueryClient } from '@tanstack/react-query';
import dottie from 'dottie';
import { produce } from 'immer';
import { useCallback, useMemo } from 'react';
import {
  UpdateRecentPlayed,
  UpdateRecentPlayedMutation,
} from '../graphql/mutations/update-recent-played.generated';
import {
  CreateRecentPlayed,
  CreateRecentPlayedMutation,
} from '../graphql/mutations/create-recent-played.generated';
import {
  GetRecentPlayed,
  GetRecentPlayedQuery,
  GetRecentPlayedQueryVariables,
} from '../graphql/queries/get-recent-played.generated';
import {
  ListRecentPlayed,
  ListRecentPlayedQuery,
} from '../graphql/queries/list-recent-played.generated';
import {
  getQueryClient,
  useGraphqlMutation,
  useGraphqlQuery,
} from '@/utils/react-query-client';

type ProgressEntityIdInput = {
  entityId: string;
  parentEntityId?: string;
  childrenEntityIds?: string[];
};

export function getCurrentProgress(
  input: GetRecentPlayedQuery['getRecentPlayed'],
  { parentEntityId, entityId }: ProgressEntityIdInput
): number {
  if (!parentEntityId) {
    return input?.playbackPercentage ?? 0;
  }
  return (
    input?.childrenRecentPlayed?.items.find(
      (item) => item?.entityId && item.entityId === entityId
    )?.playbackPercentage ?? 0
  );
}

function calculateParentPlaybackProgress(
  playbackPercentage: number = 0,
  input: GetRecentPlayedQuery['getRecentPlayed'],
  { childrenEntityIds = [], entityId }: ProgressEntityIdInput
): number {
  const percentageMap: Record<string, number> = {};

  input?.childrenRecentPlayed?.items?.forEach((item) => {
    if (item) {
      percentageMap[item.entityId] = item.playbackPercentage ?? 0;
    }
  });

  percentageMap[entityId] = playbackPercentage;

  const totalProgressPercentage = childrenEntityIds.reduce(
    (total, childEntityId) => {
      return total + (percentageMap[childEntityId] ?? 0);
    },
    0
  );

  return roundOff(totalProgressPercentage / (childrenEntityIds.length ?? 1));
}

function updateQueryData(
  entityId: string,
  owner: string,
  input:
    | CreateRecentPlayedMutation['createRecentPlayed']
    | UpdateRecentPlayedMutation['updateRecentPlayed']
) {
  if (input) {
    const queryClient = getQueryClient();

    const getRecentPlayedQueryKey = createQueryKey(GetRecentPlayed, {
      entityId,
      owner,
    });

    queryClient.setQueryData<GetRecentPlayedQuery>(
      getRecentPlayedQueryKey,
      (old) => ({
        ...old,
        getRecentPlayed: input,
      })
    );

    const listRecentPlayedQueryKey = createQueryKey(ListRecentPlayed, {
      owner,
      limit: 500,
    });

    queryClient.setQueryData<ListRecentPlayedQuery>(
      listRecentPlayedQueryKey,
      (old) =>
        produce(old ?? {}, (draft) => {
          dottie.set(
            draft,
            'listRecentPlayed.items',
            draft?.listRecentPlayed?.items ?? []
          );

          const existing = draft.listRecentPlayed?.items.find(
            (item) => item?.entityId === entityId
          );

          if (existing) {
            draft.listRecentPlayed?.items.forEach((item) => {
              if (item?.entityId === entityId) {
                item.playbackPercentage = input.playbackPercentage;
              }
            });
          } else {
            draft.listRecentPlayed?.items.push({
              playbackPercentage: input.playbackPercentage,
              entityId,
            });
          }
        })
    );
  }
}

export function useRecentPlayedGetApi(
  variables: GetRecentPlayedQueryVariables
) {
  const owner = authStore.useTracked.user()?.userId ?? '';
  return useGraphqlQuery(GetRecentPlayed, variables, {
    enabled: !!owner,
  });
}

export function useRecentPlayedEntityApi({
  childrenEntityIds,
  parentEntityId,
  entityId,
}: ProgressEntityIdInput) {
  const queryClient = useQueryClient();
  const owner = authStore.useTracked.user()?.userId ?? '';

  const variables: GetRecentPlayedQueryVariables = useMemo(
    () => ({
      entityId: parentEntityId || entityId,
      owner,
    }),
    [entityId, owner, parentEntityId]
  );

  const { isLoading: isCurrentProgressLoading, data: recentPlayed } =
    useRecentPlayedGetApi(variables);

  const currentProgress = getCurrentProgress(recentPlayed?.getRecentPlayed, {
    entityId,
    parentEntityId,
  });

  const { mutateAsync: createAsync } = useGraphqlMutation(
    CreateRecentPlayed,
    {},
    {
      onSuccess: (data, variables) => {
        if (!parentEntityId || variables.input?.entityId === parentEntityId) {
          updateQueryData(
            parentEntityId || entityId,
            owner,
            data.createRecentPlayed
          );
        }
      },
    }
  );
  const { mutateAsync: updateAsync } = useGraphqlMutation(
    UpdateRecentPlayed,
    {},
    {
      onSuccess: (data, variables) => {
        if (!parentEntityId || variables.input?.entityId === parentEntityId) {
          updateQueryData(
            parentEntityId || entityId,
            owner,
            data.updateRecentPlayed
          );
        }
      },
    }
  );

  const updateProgress = useCallback(
    async (playbackPercentage: number) => {
      const lastPlayedAt = new Date().toISOString();
      const getRecentPlayedQueryKey = createQueryKey(
        GetRecentPlayed,
        variables
      );
      const recentPlayed = queryClient.getQueryData<GetRecentPlayedQuery>(
        getRecentPlayedQueryKey
      );

      if (parentEntityId) {
        const existingChild =
          recentPlayed?.getRecentPlayed?.childrenRecentPlayed?.items.find(
            (item) => item?.entityId && item.entityId === entityId
          );

        const mutateChildAsync = existingChild ? updateAsync : createAsync;

        await mutateChildAsync({
          input: {
            _version: existingChild?._version,
            entityId,
            owner,
            playbackPercentage,
            lastPlayedAt,
            recentPlayedChildrenRecentPlayedEntityId: parentEntityId,
            recentPlayedChildrenRecentPlayedOwner: owner,
          },
        });

        const mutateParentAsync = recentPlayed?.getRecentPlayed
          ? updateAsync
          : createAsync;

        await mutateParentAsync({
          input: {
            _version: recentPlayed?.getRecentPlayed?._version,
            entityId: parentEntityId,
            owner,
            playbackPercentage: calculateParentPlaybackProgress(
              playbackPercentage,
              recentPlayed?.getRecentPlayed,
              { parentEntityId, entityId, childrenEntityIds }
            ),
            lastPlayedAt,
          },
          withChildren: true,
        });
      } else {
        const mutateAsync = recentPlayed?.getRecentPlayed
          ? updateAsync
          : createAsync;

        await mutateAsync({
          input: {
            _version: recentPlayed?.getRecentPlayed?._version,
            entityId,
            owner,
            playbackPercentage,
            lastPlayedAt,
          },
        });
      }
    },
    [
      variables,
      queryClient,
      parentEntityId,
      updateAsync,
      createAsync,
      entityId,
      owner,
      childrenEntityIds,
    ]
  );

  return {
    isCurrentProgressLoading,
    currentProgress,
    updateProgress,
  };
}

export function useRecentPlayedListApi(entityId?: string) {
  const owner = authStore.useTracked.user()?.userId ?? '';

  const { data: recentPlayedMap } = useGraphqlQuery(
    ListRecentPlayed,
    { owner, limit: 500 },
    {
      enabled: !!(owner && entityId),
      select: (data) =>
        data.listRecentPlayed?.items.reduce<Record<string, number>>(
          (allRecords, currentRecord) => {
            if (currentRecord?.entityId) {
              allRecords[currentRecord.entityId] =
                currentRecord.playbackPercentage ?? 0;
            }
            return allRecords;
          },
          {}
        ),
    }
  );

  return entityId ? recentPlayedMap?.[entityId] ?? 0 : 0;
}
