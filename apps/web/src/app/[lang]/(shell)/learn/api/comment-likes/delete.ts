import { CommentLike, DeleteCommentLikeInput } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CommentSelectionSetResponse } from '../comments/read';
import { useUpdateCommentContentInStore } from '../comments/update';
import {
  CommentLikeSelectionSetResponse,
  getUserCommentLikeQueryKey
} from './read';

/**
 * Type definition for the variables required to delete a comment like.
 * Extends DeleteECommentLikeInput and includes the comment id & parent id.
 */
export type DeleteCommentLikeVariables = DeleteCommentLikeInput &
  Pick<CommentLike, 'commentId'> &
  Pick<CommentSelectionSetResponse, 'likesCount' | 'parentId' | 'type'>; // Needed for the comment query key;
/**
 * Custom hook to delete a comment like.
 * Utilizes useMutation from react-query to handle the mutation.
 *
 * @returns - The mutation object returned by useMutation.
 */
export function useDeleteCommentLike() {
  const graphql = useGraphqlClient();
  const queryClient = useQueryClient();
  const updateCommentContentInStore = useUpdateCommentContentInStore();

  /**
   * Mutation function to delete a comment like.
   *
   * @param payload - The variables required to delete the comment like.
   */
  return useMutation({
    async mutationFn(payload: DeleteCommentLikeVariables) {
      const response = await graphql.models.CommentLike.delete({
        id: payload.id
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

      // Cancel any outgoing queries for the comment likes and comments list
      const likeQueryCancel = queryClient.cancelQueries({
        queryKey: commentLikeQueryKey
      });

      await Promise.allSettled([likeQueryCancel]);

      // Get the previous state of the comment likes and comments list
      const previousCommentLike =
        queryClient.getQueryData<CommentLikeSelectionSetResponse | null>(
          commentLikeQueryKey
        );

      // Optimistically remove comment like
      queryClient.setQueryData<CommentLikeSelectionSetResponse | null>(
        commentLikeQueryKey,
        null
      );

      // Optimistically update the cache for the comment like count
      updateCommentContentInStore({
        id: payload.commentId,
        likesCount: (payload.likesCount ?? 0) - 1,
        commentsCount: null,
        content: null,
        parentId: payload.parentId,
        type: payload.type
      });

      return { previousCommentLike };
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
    }
  });
}
