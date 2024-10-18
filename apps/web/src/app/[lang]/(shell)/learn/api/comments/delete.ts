'use client';

import { CommentType } from '@/__generated__/API';
import {
  getSocialProofQueryKey,
  SocialProofQueryResponse
} from '@/api/social-proof/read';
import { useUpdateSocialProofInStore } from '@/api/social-proof/utils';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { produce } from 'immer';
import compact from 'lodash-es/compact';
import { useCallback, useEffect } from 'react';
import {
  CommentSelectionSetResponse,
  InfiniteCommentsPaginatedResponse,
  listCommentsQueryKey,
  listCommentsSelectionSet
} from './read';

function useRemoveCommentFromStore() {
  const queryClient = useQueryClient();
  const updateSocialProof = useUpdateSocialProofInStore();

  return useCallback(
    ({ comment }: DeleteCommentMutationInput) => {
      const parentId = comment.parentId;
      const type = comment.type ?? CommentType.COMMENT;

      if (!parentId) {
        return;
      }

      // Only update the Social Proof for Comments, which is on the entity.
      if (type == CommentType.COMMENT) {
        updateSocialProof(parentId, (old) => ({
          commentsCount: (old?.commentsCount ?? 0) - 1
        }));
      } else {
        // For Replies the count is maintained on the comment itself
        // TODO: Optimisticly update the count?
      }

      const queryKeyPrefix = listCommentsQueryKey({
        parentId,
        type
      });

      const previousCommentsData =
        queryClient.getQueriesData<InfiniteCommentsPaginatedResponse>({
          queryKey: queryKeyPrefix
        });

      previousCommentsData.forEach(([queryKey, previousComments]) => {
        if (previousComments) {
          // Update the comments list query with the new comment
          queryClient.setQueryData<InfiniteCommentsPaginatedResponse>(
            queryKey,
            () => {
              return produce(previousComments, (draft) => {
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
    },
    [queryClient, updateSocialProof]
  );
}

export type DeleteCommentMutationInput = {
  comment: CommentSelectionSetResponse;
};

export function useDeleteCommentMutation() {
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const removeCommentFromStore = useRemoveCommentFromStore();

  return useMutation({
    async mutationFn({ comment }: DeleteCommentMutationInput) {
      const response = await graphqlClient.models.Comment.delete({
        id: comment.id
      });
      if (response.errors?.length) {
        throw response.errors;
      }
      return response.data;
    },
    onMutate: async ({ comment }) => {
      const parentId = comment.parentId;
      const type = comment.type ?? CommentType.COMMENT;

      if (!parentId) {
        return;
      }
      const commentsListQueryKey = listCommentsQueryKey({ parentId, type });
      const socialProofQueryKey = getSocialProofQueryKey(parentId);

      const listQueryCancel = queryClient.cancelQueries({
        queryKey: commentsListQueryKey
      });
      const socialProofQueryCancel = queryClient.cancelQueries({
        queryKey: socialProofQueryKey
      });

      // Wait for all cancellations to settle
      await Promise.allSettled(
        compact([listQueryCancel, socialProofQueryCancel])
      );

      const previousCommentsList =
        queryClient.getQueriesData<InfiniteCommentsPaginatedResponse>({
          queryKey: commentsListQueryKey
        });

      const previousSocialProof =
        queryClient.getQueryData<SocialProofQueryResponse>(socialProofQueryKey);

      removeCommentFromStore({ comment });

      return { previousCommentsList, previousSocialProof };
    },
    onError: (_, { comment }, context) => {
      const parentId = comment.parentId;

      if (!context || !parentId) {
        return;
      }

      const { previousCommentsList, previousSocialProof } = context;
      const socialProofQueryKey = getSocialProofQueryKey(parentId);

      previousCommentsList.forEach(([queryKey, previousComments]) => {
        if (previousComments) {
          queryClient.setQueryData<InfiniteCommentsPaginatedResponse>(
            queryKey,
            previousComments
          );
        }
      });

      queryClient.setQueryData<SocialProofQueryResponse>(
        socialProofQueryKey,
        previousSocialProof
      );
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
      next: (payload) => {
        const comment = payload as unknown as CommentSelectionSetResponse;
        removeCommentFromStore({ comment });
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
