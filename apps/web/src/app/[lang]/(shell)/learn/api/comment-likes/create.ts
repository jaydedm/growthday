'use client';

import { CreateCommentLikeInput } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CommentSelectionSetResponse } from '../comments/read';
import { useUpdateCommentContentInStore } from '../comments/update';
import {
  CommentLikeSelectionSetResponse,
  getUserCommentLikeQueryKey
} from './read';

export type CreateCommentLikeMutationInput = Pick<
  CreateCommentLikeInput,
  'commentId' | 'threadId'
> &
  Pick<CommentSelectionSetResponse, 'likesCount' | 'parentId' | 'type'>; // Needed for the comment query key

/**
 * Custom React hook for creating a comment like.
 *
 * @returns Mutation for creating comment like
 */
export function useCreateCommentLike() {
  const graphql = useGraphqlClient();
  const queryClient = useQueryClient();
  const userProfileId = authStore.useTracked.userId();
  const updateCommentContentInStore = useUpdateCommentContentInStore();

  /**
   * Mutation function to create a comment like.
   *
   * @param payload - The payload containing the comment ID.
   * @returns The response data or null
   */
  return useMutation({
    async mutationFn(payload: CreateCommentLikeMutationInput) {
      if (!userProfileId) {
        return null;
      }
      const response = await graphql.models.CommentLike.create({
        commentId: payload.commentId,
        threadId: payload.threadId,
        userProfileId
      });
      if (response.errors?.length) {
        throw response.errors;
      }
      return response.data;
    },
    async onMutate(payload) {
      if (!userProfileId) {
        // Return null if userProfileId is not available
        return null;
      }

      const commentLikeQueryKey = getUserCommentLikeQueryKey(payload.commentId);

      // Cancel any outgoing queries for comment like and comment list
      const likeQueryCancel = queryClient.cancelQueries({
        queryKey: commentLikeQueryKey
      });

      await Promise.allSettled([likeQueryCancel]);

      // Get the previous cache data for comment like
      const previousCommentLike =
        queryClient.getQueryData<CommentLikeSelectionSetResponse | null>(
          commentLikeQueryKey
        );
      // Optimistically update the cache for comment like
      queryClient.setQueryData<CommentLikeSelectionSetResponse | null>(
        commentLikeQueryKey,
        {
          userProfileId,
          id: `${payload.commentId}-like-id`,
          commentId: payload.commentId,
          threadId: payload.threadId
        }
      );

      // Optimistically update the cache for the comment like count
      updateCommentContentInStore({
        id: payload.commentId,
        likesCount: (payload.likesCount ?? 0) + 1,
        commentsCount: null,
        content: null,
        parentId: payload.parentId,
        type: payload.type
      });

      return { previousCommentLike };
    },
    /**
     * Rollback the cache updates in case of an error.
     *
     * @param _ - The error object.
     * @param payload - The payload containing the comment ID.
     * @param context - The context containing previous cache data.
     */
    onError(_, payload, context) {
      if (context) {
        const commentLikeQueryKey = getUserCommentLikeQueryKey(
          payload.commentId
        );

        // Rollback to the previous state in case of an error
        queryClient.setQueryData<CommentLikeSelectionSetResponse | null>(
          commentLikeQueryKey,
          context.previousCommentLike
        );
        // Rollback the likeCount change
        updateCommentContentInStore({
          id: payload.commentId,
          likesCount: payload.likesCount,
          commentsCount: null,
          content: null,
          parentId: payload.parentId,
          type: payload.type
        });
      }
    },
    /**
     * Update the cache with the response data on successful mutation.
     *
     * @param response - The response data from the mutation.
     * @returns Returns null if response is not available.
     */
    onSuccess(response) {
      if (!response) {
        return null;
      }
      const commentLikeQueryKey = getUserCommentLikeQueryKey(
        response.commentId
      );
      // Update the cache with the response data
      queryClient.setQueryData<CommentLikeSelectionSetResponse | null>(
        commentLikeQueryKey,
        {
          userProfileId: response.userProfileId,
          id: response.id,
          commentId: response.commentId,
          threadId: response.threadId
        }
      );
    }
  });
}
