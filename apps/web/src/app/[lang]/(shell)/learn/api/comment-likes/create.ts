'use client';

import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authStore } from '@/stores/auth-store';
import { CreateCommentLikeInput } from '@/__generated__/API';
import {
  CommentLikeSelectionSetResponse,
  getUserCommentLikeQueryKey,
} from '@/app/[lang]/(shell)/learn/api/comment-likes/read';
import { InfiniteCommentsPaginatedResponse } from '@/app/[lang]/(shell)/learn/api/comments/read';
import { getSocialProofQueryKey } from '@/api/social-proof/read';
import { useUpdateSocialProofInStore } from '@/api/social-proof/utils';

export type CreateCommentLikeMutationInput = Pick<
  CreateCommentLikeInput,
  'commentId'
>;

/**
 * Custom React hook for creating a comment like.
 *
 * @returns Mutation for creating comment like
 */
export function useCreateCommentLike() {
  const graphql = useGraphqlClient();
  const queryClient = useQueryClient();
  const userProfileId = authStore.useTracked.userId();
  const updateSocialProof = useUpdateSocialProofInStore();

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
        userProfileId,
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
      const socialProofQueryKey = getSocialProofQueryKey(payload.commentId);

      // Cancel any outgoing queries for comment like and comment list
      const likeQueryCancel = queryClient.cancelQueries({
        queryKey: commentLikeQueryKey,
      });
      const socialProofQueryCancel = queryClient.cancelQueries({
        queryKey: socialProofQueryKey,
      });

      await Promise.allSettled([likeQueryCancel, socialProofQueryCancel]);

      // Get the previous cache data for comment like
      const previousCommentLike =
        queryClient.getQueryData<CommentLikeSelectionSetResponse | null>(
          commentLikeQueryKey
        );
      const previousSocialProof =
        queryClient.getQueryData<InfiniteCommentsPaginatedResponse>(
          socialProofQueryKey
        );
      // Optimistically update the cache for comment like
      queryClient.setQueryData<CommentLikeSelectionSetResponse | null>(
        commentLikeQueryKey,
        {
          userProfileId,
          id: `${payload.commentId}-like-id`,
          commentId: payload.commentId,
        }
      );
      // Optimistically update the cache for comment like count
      updateSocialProof(payload.commentId, (old) => ({
        likesCount: (old?.likesCount ?? 0) + 1,
      }));

      return { previousCommentLike, previousSocialProof };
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
        const socialProofQueryKey = getSocialProofQueryKey(payload.commentId);

        // Rollback to the previous state in case of an error
        queryClient.setQueryData<CommentLikeSelectionSetResponse | null>(
          commentLikeQueryKey,
          context.previousCommentLike
        );
        queryClient.setQueryData<InfiniteCommentsPaginatedResponse>(
          socialProofQueryKey,
          context.previousSocialProof
        );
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
        }
      );
    },
  });
}
