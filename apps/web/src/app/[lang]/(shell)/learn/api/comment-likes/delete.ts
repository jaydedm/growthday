import { CommentLike, DeleteCommentLikeInput } from '@/__generated__/API';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import {
  CommentLikeSelectionSetResponse,
  getUserCommentLikeQueryKey,
} from '@/app/[lang]/(shell)/learn/api/comment-likes/read';
import { InfiniteCommentsPaginatedResponse } from '@/app/[lang]/(shell)/learn/api/comments/read';
import { getSocialProofQueryKey } from '@/api/social-proof/read';
import { useUpdateSocialProofInStore } from '@/api/social-proof/utils';

/**
 * Type definition for the variables required to delete a comment like.
 * Extends DeleteECommentLikeInput and includes the comment id & parent id.
 */
export type DeleteCommentLikeVariables = DeleteCommentLikeInput &
  Pick<CommentLike, 'commentId'>;
/**
 * Custom hook to delete a comment like.
 * Utilizes useMutation from react-query to handle the mutation.
 *
 * @returns - The mutation object returned by useMutation.
 */
export function useDeleteCommentLike() {
  const graphql = useGraphqlClient();
  const queryClient = useQueryClient();
  const updateSocialProof = useUpdateSocialProofInStore();

  /**
   * Mutation function to delete a comment like.
   *
   * @param payload - The variables required to delete the comment like.
   */
  return useMutation({
    async mutationFn(payload: DeleteCommentLikeVariables) {
      const response = await graphql.models.CommentLike.delete({
        id: payload.id,
      });
      if (response.errors?.length) {
        throw response.errors;
      }
    },
    /**
     * Function to handle optimistic updates before the mutation is fired.
     *
     * @param payload - The variables required to delete the comment like.
     * @returns - The previous state of the comment like and comments list with likes count
     */
    async onMutate(payload) {
      const commentLikeQueryKey = getUserCommentLikeQueryKey(payload.commentId);
      const socialProofQueryKey = getSocialProofQueryKey(payload.commentId);

      // Cancel any outgoing queries for the comment likes and comments list
      const likeQueryCancel = queryClient.cancelQueries({
        queryKey: commentLikeQueryKey,
      });
      const socialProofQueryCancel = queryClient.cancelQueries({
        queryKey: socialProofQueryKey,
      });

      await Promise.allSettled([likeQueryCancel, socialProofQueryCancel]);

      // Get the previous state of the comment likes and comments list
      const previousCommentLike =
        queryClient.getQueryData<CommentLikeSelectionSetResponse | null>(
          commentLikeQueryKey
        );

      const previousSocialProof =
        queryClient.getQueryData<InfiniteCommentsPaginatedResponse>(
          socialProofQueryKey
        );

      // Optimistically remove comment like
      queryClient.setQueryData<CommentLikeSelectionSetResponse | null>(
        commentLikeQueryKey,
        null
      );

      // Optimistically update the cache for comment like count
      updateSocialProof(payload.commentId, (old) => ({
        likesCount: (old?.likesCount ?? 0) - 1,
      }));

      return { previousCommentLike, previousSocialProof };
    },
    /**
     * Function to handle errors during the mutation.
     *
     * @param _ - The error object.
     * @param payload - The variables required to delete the comment like.
     * @param context - The context object containing the previous state.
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
  });
}
