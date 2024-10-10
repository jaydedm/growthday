'use client';

import { CommentType, UpdateCommentInput } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { produce } from 'immer';
import { useCallback, useEffect } from 'react';
import {
  CommentSelectionSetResponse,
  InfiniteCommentsPaginatedResponse,
  ListCommentsQueryKey,
  listCommentsSelectionSet
} from './read';

// Type definition for the input of the update comment mutation
export type UpdateCommentMutationInput = Pick<
  UpdateCommentInput,
  'content' | 'id' | 'likesCount' | 'commentsCount'
> &
  Pick<CommentSelectionSetResponse, 'parentId' | 'type'>;

/**
 * Custom hook to update the content of a comment in the local store.
 * It uses Immer to immutably update the comment content in the store.
 */
export function useUpdateCommentContentInStore() {
  const queryClient = useQueryClient();

  return useCallback(
    (variables: UpdateCommentMutationInput) => {
      const parentId = variables.parentId;
      const type = variables.type ?? CommentType.COMMENT;

      if (!parentId) {
        return;
      }
      queryClient.setQueryData<InfiniteCommentsPaginatedResponse>(
        ListCommentsQueryKey({ parentId, type }),
        (old) => {
          if (!old) {
            return old;
          }

          return produce(old, (draft) => {
            for (const page of draft.pages) {
              for (const comment of page.comments) {
                if (comment.id === variables.id) {
                  if (variables.content) {
                    comment.content = variables.content;
                  }
                  if (variables.likesCount != null) {
                    comment.likesCount = variables.likesCount;
                  }
                  if (variables.commentsCount != null) {
                    comment.commentsCount = variables.commentsCount;
                  }
                }
              }
            }
          });
        }
      );
    },
    [queryClient]
  );
}

/**
 * Custom hook to handle the mutation for updating a comment.
 * It updates the comment in the backend and also optimistically updates the comment in the local store.
 * Deletion is handled by marking the comment as redacted and emptying the content
 */
export function useUpdateCommentMutation() {
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const updateCommentContentInStore = useUpdateCommentContentInStore();

  return useMutation({
    async mutationFn(variables: UpdateCommentMutationInput) {
      const response = await graphqlClient.models.Comment.update({
        id: variables.id,
        content: variables.content ?? ''
      });
      if (response.errors?.length) {
        throw response.errors;
      }
      return response.data;
    },
    onMutate: async (variables) => {
      const parentId = variables.parentId;
      const type = variables.type ?? CommentType.COMMENT;

      if (!parentId) {
        return;
      }
      const queryKey = ListCommentsQueryKey({ parentId, type });

      // Cancel ongoing queries related to comments list to prevent race conditions
      await queryClient.cancelQueries({ queryKey });
      const previousCommentData =
        queryClient.getQueryData<InfiniteCommentsPaginatedResponse>(queryKey);

      // Optimistically update the comment content in the local store
      updateCommentContentInStore(variables);
      return { previousCommentData };
    },
    onError: (_, variables, context) => {
      const parentId = variables.parentId;
      const type = variables.type ?? CommentType.COMMENT;

      if (!context || !parentId) {
        return;
      }
      // Rollback the optimistic update if the mutation fails
      const queryKey = ListCommentsQueryKey({ parentId, type });

      queryClient.setQueryData<InfiniteCommentsPaginatedResponse>(
        queryKey,
        context.previousCommentData
      );
    }
  });
}

/**
 * Custom hook to subscribe to updates of comments for a specific entity.
 * It listens for comment update events and updates the local store accordingly.
 *
 * @param threadId - The ID of the thread to subscribe to comments updates for.
 */
export function useOnUpdateCommentSubscription(threadId: string) {
  const updateCommentContentInStore = useUpdateCommentContentInStore();
  const userId = authStore.useTracked.userId();
  const graphqlClient = useGraphqlClient();

  useEffect(() => {
    if (!userId) {
      return;
    }

    const subscription = graphqlClient.models.Comment.onUpdate({
      selectionSet: listCommentsSelectionSet,
      filter: {
        threadId: {
          eq: threadId
        }
      }
    }).subscribe({
      next: (data) => {
        // Update the comment content in the local store
        updateCommentContentInStore(data as CommentSelectionSetResponse);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [
    threadId,
    graphqlClient.models.Comment,
    updateCommentContentInStore,
    userId
  ]);
}
