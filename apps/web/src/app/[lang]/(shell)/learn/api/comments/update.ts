'use client';

import { CommentType, UpdateCommentInput } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useAuthStore } from '@/stores/auth-store-provider';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import {
  InfiniteData,
  useMutation,
  useQueryClient
} from '@tanstack/react-query';
import { produce } from 'immer';
import { useCallback, useEffect } from 'react';
import {
  FlattenedCommunityFeedData,
  getCommunityFeedInfiniteQueryKey
} from '../../../community/api/community-feed';
import {
  CommentSelectionSetResponse,
  InfiniteCommentsPaginatedResponse,
  listCommentsQueryKey,
  listCommentsSelectionSet
} from './read';

// Type definition for the input of the update comment mutation
export type UpdateCommentMutationInput = Pick<
  UpdateCommentInput,
  'content' | 'id' | 'likesCount' | 'commentsCount' | 'images'
> &
  Pick<CommentSelectionSetResponse, 'threadId' | 'parentId' | 'type'>;

/**
 * Custom hook to update the content of a comment in the local store.
 * It uses Immer to immutably update the comment content in the store.
 */
export function useUpdateCommentInStore() {
  const queryClient = useQueryClient();

  return useCallback(
    async (variables: UpdateCommentMutationInput) => {
      const threadId = variables.threadId;
      const parentId = variables.parentId;
      const type = variables.type ?? CommentType.COMMENT;

      if (!parentId) {
        return null;
      }

      const commentsQueryKeyPrefix = listCommentsQueryKey({
        threadId,
        parentId,
        type
      });

      const communityFeedQueryKeyPrefix = getCommunityFeedInfiniteQueryKey();

      await Promise.all([
        queryClient.cancelQueries({
          queryKey: commentsQueryKeyPrefix
        }),
        queryClient.cancelQueries({
          queryKey: communityFeedQueryKeyPrefix
        })
      ]);

      const previousCommentsData =
        queryClient.getQueriesData<InfiniteCommentsPaginatedResponse>({
          queryKey: commentsQueryKeyPrefix
        });

      previousCommentsData.forEach(([queryKey, previousComments]) => {
        if (previousComments) {
          // Update the comments list query with the new comment
          queryClient.setQueryData<InfiniteCommentsPaginatedResponse>(
            queryKey,
            () => {
              return produce(previousComments, (draft) => {
                for (const page of draft.pages) {
                  for (const comment of page.comments) {
                    if (comment?.id === variables.id) {
                      if (variables.content) {
                        comment.content = variables.content;
                      }
                      if (variables.images) {
                        comment.images =
                          variables.images as CommentSelectionSetResponse['images'];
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
        }
      });

      const previousCommunityFeed = queryClient.getQueriesData<
        InfiniteData<FlattenedCommunityFeedData> | undefined
      >({
        queryKey: communityFeedQueryKeyPrefix
      });

      queryClient.setQueriesData<
        InfiniteData<FlattenedCommunityFeedData> | undefined
      >(
        {
          queryKey: communityFeedQueryKeyPrefix
        },
        (old) => {
          if (!old) {
            return old;
          }
          return produce(old, (draft) => {
            for (const page of draft.pages) {
              const comment = page.itemsMap?.[variables.id];
              if (comment) {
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
          });
        }
      );

      return () => {
        // Revert comments state
        for (const [key, data] of previousCommentsData) {
          queryClient.setQueryData(key, data);
        }

        // Revert community feed
        for (const [key, data] of previousCommunityFeed) {
          queryClient.setQueryData(key, data);
        }
      };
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
  const { i18n } = useLingui();
  const graphqlClient = useGraphqlClient();
  const updateCommentContentInStore = useUpdateCommentInStore();

  return useMutation({
    async mutationFn(variables: UpdateCommentMutationInput) {
      const response = await graphqlClient.models.Comment.update({
        id: variables.id,
        images: variables.images,
        content: variables.content ?? ''
      });

      if (response.errors?.length) {
        const errorMessage = `Failed to update comment: ${response.errors
          .map((error) => error.message)
          .join(', ')}`;
        console.error(errorMessage);

        snackbarStore.set.create(
          'error',
          i18n.t({
            id: 'entity-comment.errors.edit',
            message: 'Error editing comment. Please try again later!'
          })
        );
        throw new Error(errorMessage);
      }

      return response.data;
    },
    onMutate: async (variables) => {
      const { parentId, type = CommentType.COMMENT } = variables;

      if (!parentId) return;

      // Optimistically update comment content in the local store
      const onError = await updateCommentContentInStore(variables);
      return { onError };
    },
    onError: (_, __, context) => {
      context?.onError?.();
    }
  });
}

/**
 * Custom hook to subscribe to updates of comments for a specific entity.
 * It listens for comment update events and updates the local store accordingly.
 *
 * @param threadId - The ID of the thread to subscribe to comments updates for.
 * @param options - Options to manage subscription behavior like disabling the subscription etc.
 */
export function useOnUpdateCommentSubscription(
  threadId: string,
  options?: {
    disabled?: boolean;
  }
) {
  const authStore = useAuthStore();
  const updateCommentContentInStore = useUpdateCommentInStore();
  const userId = authStore.useTracked.userId();
  const graphqlClient = useGraphqlClient();

  useEffect(() => {
    if (!threadId || !userId || options?.disabled) {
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
      next: async (data) => {
        const comment = data as UpdateCommentMutationInput;
        // Update the comment content in the local store
        await updateCommentContentInStore(comment);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [
    threadId,
    graphqlClient.models.Comment,
    updateCommentContentInStore,
    userId,
    options?.disabled
  ]);
}
