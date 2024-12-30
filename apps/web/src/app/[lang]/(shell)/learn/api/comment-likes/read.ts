import { CommentLike } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useAuthStore } from '@/stores/auth-store-provider';
import {
  useQuery,
  useQueryClient,
  UseQueryOptions
} from '@tanstack/react-query';
import { SelectionSet } from 'aws-amplify/data';

export const getUserCommentLikeQueryKey = (
  commentId?: CommentLike['commentId'] | null
) => ['comments', 'like', { commentId }];

const commentLikeSelectionSet = [
  'userProfileId',
  'threadId',
  'commentId',
  'id'
] as const;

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
  const authStore = useAuthStore();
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

/**
 * Hook to fetch all user comment like for a comment thread.
 *
 * @param threadId - The ID of the comment thread.
 * @returns An array of comment like objects.
 */
export function useGetUserThreadCommentLike(threadId: CommentLike['threadId']) {
  const authStore = useAuthStore();
  const graphql = useGraphqlClient();
  const queryClient = useQueryClient();
  const userId = authStore.useTracked.userId();

  return useQuery<CommentLikeSelectionSetResponse[]>({
    queryKey: ['listCommentLikeByUserProfileIdAndThreadId', threadId],
    enabled: !!userId,
    queryFn: async () => {
      const response =
        await graphql.models.CommentLike.listCommentLikeByUserProfileIdAndThreadId(
          {
            userProfileId: userId ?? '',
            threadId: { eq: threadId }
          },
          {
            selectionSet: commentLikeSelectionSet
          }
        );

      if (response.errors?.length) {
        throw response.errors;
      }

      return response.data;
    },
    onSuccess: (data: CommentLikeSelectionSetResponse[]) => {
      if (data && data.length > 0) {
        // Iterate over the array and cache each individual comment like
        data.forEach((like) => {
          queryClient.setQueryData(
            getUserCommentLikeQueryKey(like.commentId),
            like
          );
        });
      }
    }
  } as UseQueryOptions<CommentLikeSelectionSetResponse[]>);
}
