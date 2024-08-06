import { CommentLike } from '@/__generated__/API';
import { useQuery } from '@tanstack/react-query';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { authStore } from '@/stores/auth-store';
import { SelectionSet } from 'aws-amplify/data';

export const getUserCommentLikeQueryKey = (
  commentId?: CommentLike['commentId'] | null
) => ['comments', 'like', { commentId }];

const commentLikeSelectionSet = ['userProfileId', 'commentId', 'id'] as const;

export type CommentLikeSelectionSetResponse = SelectionSet<
  CommentLike,
  typeof commentLikeSelectionSet
>;

/**
 * Custom hook to fetch user comment like using React Query.
 *
 * @param commentId - The ID of the comment.
 * @returns The comment like object for current comment Id and user Id
 */
export function useGetUserCommentLike(commentId: CommentLike['commentId']) {
  const graphql = useGraphqlClient();
  const userId = authStore.useTracked.userId();

  return useQuery<CommentLikeSelectionSetResponse | null>({
    queryKey: getUserCommentLikeQueryKey(commentId),
    enabled: !!userId,
    queryFn: async () => {
      if (!userId) {
        return null;
      }

      const response =
        await graphql.models.CommentLike.listCommentLikeByCommentIdAndUserProfileId(
          {
            commentId,
            userProfileId: { eq: userId }
          },
          {
            selectionSet: commentLikeSelectionSet
          }
        );

      if (response.errors?.length) {
        throw response.errors;
      }

      return response.data[0] ?? null;
    }
  });
}
