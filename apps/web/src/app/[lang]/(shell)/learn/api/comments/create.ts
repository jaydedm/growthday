'use client';

import { CommentType, CreateCommentInput, Entity } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { produce } from 'immer';
import { useCallback, useEffect } from 'react';
import { useGetCurrentUserProfile } from '../../../profile/api/user-profile/read/client';
import { commentCreateSubscription } from './graphql';
import {
  CommentSelectionSetResponse,
  InfiniteCommentsPaginatedResponse,
  ListCommentsQueryKey,
  listCommentsSelectionSet
} from './read';

export type CreateCommentMutationInput = Pick<
  CreateCommentInput,
  'threadId' | 'parentId' | 'content' | 'type' | 'parentType'
>;

/**
 * Custom hook to add a new comment to the store (React Query cache).
 * It updates both the comments list and social proof count.
 *
 * @returns Function to add a new comment to the store.
 */
function useAddCommentToStore() {
  const queryClient = useQueryClient();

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
    },
    [queryClient]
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
  const userProfile = useGetCurrentUserProfile();

  return useMutation({
    async mutationFn(variables: CreateCommentMutationInput) {
      const profileImage = {
        height: userProfile.data?.profileImage?.height,
        width: userProfile.data?.profileImage?.width,
        s3Key: userProfile.data?.profileImage?.s3Key
      };

      // Perform the GraphQL mutation to create a new comment
      const response = await graphqlClient.models.Comment.create(
        {
          owner: userId,
          visibility: 'VISIBLE',
          createdAt: dayjs().toISOString(),
          ...variables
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
 * Custom hook to subscribe to new comments for a specific comment thread.
 * Updates the store with new comments received via subscription.
 *
 * @param threadId - The ID of the thread to subscribe to.
 */
export function useOnCreateCommentSubscription(threadId: Entity['slugId']) {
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
            threadId: {
              eq: threadId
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
  }, [addCommentToStore, threadId, graphqlClient, userId]);
}
