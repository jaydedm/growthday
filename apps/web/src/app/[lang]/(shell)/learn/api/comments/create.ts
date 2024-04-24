'use client';

import { authStore } from '@/stores/auth-store';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { createQueryKey } from '@/utils/create-query-key';
import { useGraphqlMutation } from '@/utils/react-query-client';
import { useQueryClient } from '@tanstack/react-query';
import dottie from 'dottie';
import { produce } from 'immer';
import { useEffect } from 'react';
import { v4 } from 'uuid';
import {
  ListComments,
  ListCommentsQuery,
} from '../../graphql/queries/list-comments.generated';
import { OnCreateComment } from '../../graphql/subscriptions/on-create-comment.generated';
import { ListCommentItem } from '../../types';
import { CreateComment } from '../../graphql/mutations/create-comment.generated';
import { CreateCommentInput } from '@/API';

export function useCreateCommentMutation(
  entityId: string,
  userProfileOwner: string
) {
  const queryClient = useQueryClient();
  const queryKey = createQueryKey(ListComments, { entityId, userProfileOwner });
  const owner = authStore.useTracked.user()?.userId;

  return useGraphqlMutation(
    CreateComment,
    { input: { entityId, owner } as CreateCommentInput },
    {
      onMutate: (variables) => {
        const previousComments =
          queryClient.getQueryData<ListCommentsQuery>(queryKey);

        const newComment: ListCommentItem = {
          ...variables.input!,
          id: v4(),
          createdAt: new Date().toISOString(),
          _version: (variables.input?._version ?? 0) + 1,
        };

        queryClient.setQueryData<ListCommentsQuery>(
          queryKey,
          getNewComments(previousComments, newComment)
        );

        return { previousComments };
      },
      onError: (error, newComment, context) => {
        console.error('Error creating comment: ', error, newComment);
        queryClient.setQueryData(queryKey, context?.previousComments);
      },
      onSuccess: (data, _, context) => {
        const newMediaComment = data.comment;

        if (!newMediaComment) return;

        queryClient.setQueryData(
          queryKey,
          getNewComments(context.previousComments, newMediaComment)
        );
      },
    }
  );
}

export function useOnCreateCommentSubscription(
  entityId: string,
  userProfileOwner: string
) {
  const queryClient = useQueryClient();
  const queryKey = createQueryKey(ListComments, { entityId, userProfileOwner });
  const graphqlClient = useGraphqlClient();

  useEffect(() => {
    if (!graphqlClient || !entityId) return;

    const subscription = graphqlClient
      .graphql({
        query: OnCreateComment,
        variables: { entityId, userProfileOwner },
      })
      .subscribe({
        next: ({ data }) => {
          const newMediaComment = data.comment;
          if (!newMediaComment) return;
          // if current user is author then cache is
          // updated via useCreateMediaCommentMutation
          if (newMediaComment.author?.owner === authStore.get.user()?.userId)
            return;

          const previousComments =
            queryClient.getQueryData<ListCommentsQuery>(queryKey);

          queryClient.setQueryData(
            queryKey,
            getNewComments(previousComments, newMediaComment)
          );
        },
        error: (error) => {
          console.error(error);
        },
      });

    return () => {
      subscription.unsubscribe();
    };
  }, [graphqlClient, entityId, queryClient, queryKey, userProfileOwner]);
}

const getNewComments = (
  previousComments: ListCommentsQuery | undefined,
  newComment: ListCommentItem
) =>
  produce(previousComments ?? {}, (previousComments) => {
    dottie.set(
      previousComments,
      'comments.items',
      previousComments?.comments?.items ?? []
    );

    if (newComment?.commentRepliesId) {
      previousComments?.comments?.items.forEach((comment) => {
        if (comment?.id === newComment.commentRepliesId) {
          dottie.set(comment!, 'replies.items', comment?.replies?.items ?? []);
          comment?.replies?.items.push(newComment);
        }
      });
    } else {
      previousComments.comments?.items.push(newComment);
    }
  });
