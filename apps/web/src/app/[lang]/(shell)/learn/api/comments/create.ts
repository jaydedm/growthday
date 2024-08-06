'use client';

import { authStore } from '@/stores/auth-store';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { produce } from 'immer';
import { CommentType, CreateCommentInput, Entity } from '@/__generated__/API';
import dayjs from 'dayjs';
import {
  CommentSelectionSetResponse,
  InfiniteCommentsPaginatedResponse,
  ListCommentsQueryKey,
  listCommentsSelectionSet
} from '@/app/[lang]/(shell)/learn/api/comments/read';
import { useCallback, useEffect } from 'react';
import { useUpdateSocialProofInStore } from '@/api/social-proof/utils';
import { commentCreateSubscription } from '@/app/[lang]/(shell)/learn/api/comments/graphql';

export type CreateCommentMutationInput = Pick<
  CreateCommentInput,
  'parentId' | 'content' | 'type' | 'parentType'
>;

/**
 * Custom hook to add a new comment to the store (React Query cache).
 * It updates both the comments list and social proof count.
 *
 * @returns Function to add a new comment to the store.
 */
function useAddCommentToStore() {
  const queryClient = useQueryClient();
  const updateSocialProof = useUpdateSocialProofInStore();

  return useCallback(
    (newComment: CommentSelectionSetResponse) => {
      const parentId = newComment.parentId;
      const type = newComment.type ?? CommentType.COMMENT;
      if (!parentId) {
        return;
      }
      // Update the comments list query with the new comment
      queryClient.setQueryData<InfiniteCommentsPaginatedResponse>(
        ListCommentsQueryKey({ parentId, type }),
        (old) => {
          if (!old) {
            return old;
          }
          // Add the new comment to the beginning of the comments list
          return produce(old, (draft) => {
            const firstPage = draft.pages.at(0);
            if (firstPage) {
              firstPage.comments.unshift(newComment);
            }
          });
        }
      );

      updateSocialProof(parentId, (old) => ({
        commentsCount: (old?.commentsCount ?? 0) + 1
      }));
    },
    [queryClient, updateSocialProof]
  );
}

type CreateCommentMutationOptions = {
  onSuccess?(): void;
};

/**
 * Custom hook to create a new comment using GraphQL mutation.
 *
 * @param options - Optional success callback.
 * @returns React Query mutation object.
 */
export function useCreateCommentMutation(
  options: CreateCommentMutationOptions = {}
) {
  const graphqlClient = useGraphqlClient();
  const addCommentToStore = useAddCommentToStore();
  const userId = authStore.useTracked.userId();

  return useMutation({
    async mutationFn(variables: CreateCommentMutationInput) {
      // Perform the GraphQL mutation to create a new comment
      const response = await graphqlClient.models.Comment.create(
        {
          ...variables,
          owner: userId,
          createdAt: dayjs().toISOString()
        },
        {
          // Documented by amplify but not typed
          // https://docs.amplify.aws/react/build-a-backend/data/query-data/#fetch-only-the-data-you-need-with-custom-selection-set
          // @ts-ignore
          selectionSet: listCommentsSelectionSet
        }
      );
      if (response.errors?.length) {
        throw response.errors;
      }
      return response.data as unknown as CommentSelectionSetResponse;
    },
    onSuccess: (data) => {
      if (!data) {
        return;
      }
      // Update the store with the new comment data if the mutation succeeds
      addCommentToStore(data);
      options.onSuccess?.();
    }
  });
}

/**
 * Custom hook to subscribe to new comments for a specific entity.
 * Updates the store with new comments received via subscription.
 *
 * @param entityId - The ID of the entity to subscribe to.
 */
export function useOnCreateCommentSubscription(entityId: Entity['slugId']) {
  const graphqlClient = useGraphqlClient();
  const addCommentToStore = useAddCommentToStore();
  const userId = authStore.useTracked.userId();

  useEffect(() => {
    if (!userId) {
      return;
    }
    // Subscribe to new comments for the given entity ID
    const subscription = graphqlClient
      .graphql({
        // Cannot fetch nested fields with generated subscriptions on model
        query: commentCreateSubscription,
        variables: {
          filter: {
            parentId: {
              eq: entityId
            },
            owner: {
              ne: userId
            }
          }
        }
      })
      .subscribe({
        next: async ({ data }) => {
          const comment = data.onCreateComment as CommentSelectionSetResponse;
          // Add the new comment to the store
          addCommentToStore(comment);
        }
      });

    return () => {
      // Cleanup the subscription on component unmount
      subscription.unsubscribe();
    };
  }, [addCommentToStore, entityId, graphqlClient, userId]);
}
