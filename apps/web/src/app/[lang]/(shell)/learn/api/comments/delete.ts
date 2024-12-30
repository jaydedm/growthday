'use client';

import { CommentType } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useAuthStore } from '@/stores/auth-store-provider';
import { snackbarStore } from '@/stores/snackbar-store';
import {
  InfiniteData,
  useMutation,
  useQueryClient
} from '@tanstack/react-query';
import { produce } from 'immer';
import { useCallback, useEffect } from 'react';
import {
  FlattenedCommunityFeedData,
  getCommunityFeedInfiniteQueryKey
} from '../../../community/api/community-feed';
import {
  CommentSelectionSetResponse,
  InfiniteCommentsPaginatedResponse,
  listCommentsQueryKey,
  listCommentsSelectionSet
} from './read';
import { useLingui } from '@lingui/react';
import { useUpdateSocialProofInStore } from '@/api/social-proof/utils';

function useRemoveCommentFromStore() {
  const queryClient = useQueryClient();

  return useCallback(
    async ({ comment }: DeleteCommentMutationInput) => {
      const threadId = comment.threadId;
      const parentId = comment.parentId;
      const type = comment.type ?? CommentType.COMMENT;

      if (!parentId) {
        return;
      }
      const commentsQueryKeyPrefix = listCommentsQueryKey({
        threadId,
        parentId,
        type
      });

      const communityFeedQueryKeyPrefix = getCommunityFeedInfiniteQueryKey();

      await Promise.all([
        queryClient.cancelQueries({
          queryKey: commentsQueryKeyPrefix
        }),
        queryClient.cancelQueries({
          queryKey: communityFeedQueryKeyPrefix
        })
      ]);

      const previousCommentsData =
        queryClient.getQueriesData<InfiniteCommentsPaginatedResponse>({
          queryKey: commentsQueryKeyPrefix
        });

      previousCommentsData.forEach(([queryKey, previousComments]) => {
        if (previousComments) {
          // Update the comments list query with the new comment
          queryClient.setQueryData<InfiniteCommentsPaginatedResponse>(
            queryKey,
            () => {
              return produce(previousComments, (draft) => {
                // decrement parent reply count
                for (const page of draft.pages) {
                  for (const comment of page.comments) {
                    if (comment.id === parentId) {
                      comment.commentsCount = (comment.commentsCount ?? 0) - 1;
                    }
                  }
                }

                for (const page of draft.pages) {
                  const index = page.comments.findIndex(
                    (pageComment) => pageComment.id === comment.id
                  );
                  if (index !== -1) {
                    page.comments.splice(index, 1);
                    break;
                  }
                }
              });
            }
          );
        }
      });

      const previousCommunityFeed = queryClient.getQueriesData<
        InfiniteData<FlattenedCommunityFeedData> | undefined
      >({
        queryKey: communityFeedQueryKeyPrefix
      });

      queryClient.setQueriesData<
        InfiniteData<FlattenedCommunityFeedData> | undefined
      >(
        {
          queryKey: communityFeedQueryKeyPrefix
        },
        (old) => {
          if (!old) {
            return old;
          }
          return produce(old, (draft) => {
            for (const page of draft.pages) {
              const comment = page.itemsMap?.[parentId];
              if (comment) {
                comment.commentsCount = (comment.commentsCount ?? 0) - 1;
              }
            }
          });
        }
      );

      return () => {
        // Revert comments state
        for (const [key, data] of previousCommentsData) {
          queryClient.setQueryData(key, data);
        }

        // Revert community feed
        for (const [key, data] of previousCommunityFeed) {
          queryClient.setQueryData(key, data);
        }
      };
    },
    [queryClient]
  );
}

export type DeleteCommentMutationInput = {
  comment: CommentSelectionSetResponse;
};

export function useDeleteCommentMutation() {
  const { i18n } = useLingui();
  const graphqlClient = useGraphqlClient();
  const removeCommentFromStore = useRemoveCommentFromStore();
  const updateSocialProof = useUpdateSocialProofInStore();

  return useMutation({
    async mutationFn({ comment }: DeleteCommentMutationInput) {
      const response = await graphqlClient.models.Comment.delete({
        id: comment.id
      });
      if (response.errors?.length) {
        const errorMessage = `Failed to delete comment: ${response.errors
          .map((error) => error.message)
          .join(', ')}`;
        console.error(errorMessage);
        snackbarStore.set.create(
          'error',
          i18n.t({
            id: 'entity-comment.errors.delete',
            message: 'Error deleting comment. Please try again later!'
          })
        );
        throw new Error(errorMessage);
      }

      return response.data;
    },
    onMutate: async ({ comment }) => {
      updateSocialProof(comment.parentId, (old) => ({
        commentsCount: (old?.commentsCount ?? 1) - 1
      }));

      const onError = await removeCommentFromStore({ comment });
      return { onError };
    },
    onError: (_, __, context) => {
      context?.onError?.();
    }
  });
}

/**
 * Custom hook to subscribe to delete comments for a specific comment thread.
 * Updates the store with deleted comment received via subscription.
 *
 * @param threadId - The ID of the thread to subscribe to.
 * @param options - Options to manage subscription behavior like disabling the subscription etc.
 */
export function useOnDeleteCommentSubscription(
  threadId: string,
  options?: {
    disabled?: boolean;
  }
) {
  const authStore = useAuthStore();
  const graphqlClient = useGraphqlClient();
  const removeCommentFromStore = useRemoveCommentFromStore();
  const userId = authStore.useTracked.userId();

  useEffect(() => {
    if (!threadId || !userId || options?.disabled) {
      return;
    }

    const subscription = graphqlClient.models.Comment.onDelete({
      selectionSet: listCommentsSelectionSet,
      filter: {
        threadId: {
          eq: threadId
        },
        owner: {
          ne: userId
        }
      }
    }).subscribe({
      next: async (payload) => {
        const comment = payload as unknown as CommentSelectionSetResponse;
        await removeCommentFromStore({ comment });
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [
    threadId,
    graphqlClient,
    removeCommentFromStore,
    userId,
    options?.disabled
  ]);
}
