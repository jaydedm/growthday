'use client';

import { ListCommentItem } from '@/app/[lang]/(shell)/learn/types';
import { produce } from 'immer';
import { createQueryKey } from '@/utils/create-query-key';
import { useQueryClient } from '@tanstack/react-query';
import { useGraphqlMutation } from '@/utils/react-query-client';
import { authStore } from '@/stores/auth-store';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import dottie from 'dottie';
import { useEffect } from 'react';
import {
  ListComments,
  ListCommentsQuery,
} from '../../graphql/queries/list-comments.generated';
import { OnUpdateComment } from '../../graphql/subscriptions/on-update-comment.generated';
import { UpdateComment } from '../../graphql/mutations/update-comment.generated';

export function useUpdateCommentMutation(entityId: string) {
  const queryClient = useQueryClient();
  const queryKey = createQueryKey(ListComments, { entityId });

  return useGraphqlMutation(
    UpdateComment,
    {},
    {
      onMutate: async (variables) => {
        await queryClient.cancelQueries({ queryKey });
        const previousComments =
          queryClient.getQueryData<ListCommentsQuery>(queryKey);

        const updatedComment = {
          ...variables.input!,
          _version: (variables.input?._version ?? 0) + 1,
        };

        queryClient.setQueryData<ListCommentsQuery>(
          queryKey,
          getUpdatedComments(
            previousComments,
            updatedComment as ListCommentItem
          )
        );

        return { previousComments };
      },
      onError: (error, previousComment, context) => {
        console.error('Error updating record: ', error, previousComment);
        queryClient.setQueryData(queryKey, context?.previousComments);
      },
    }
  );
}

export function useOnUpdateCommentSubscription(entityId: string) {
  const queryClient = useQueryClient();
  const queryKey = createQueryKey(ListComments, { entityId });
  const graphqlClient = useGraphqlClient();

  useEffect(() => {
    if (!graphqlClient || !entityId) return;

    const subscription = graphqlClient
      .graphql({
        query: OnUpdateComment,
        variables: { entityId },
      })
      .subscribe({
        next: ({ data }) => {
          const updatedComment = data.comment;
          if (!updatedComment) return;
          // if current user is author then cache is
          // updated via useUpdateCommentMutation
          if (updatedComment.owner === authStore.get.user()?.userId) return;

          const previousComments =
            queryClient.getQueryData<ListCommentsQuery>(queryKey);

          queryClient.setQueryData(
            queryKey,
            getUpdatedComments(previousComments, updatedComment)
          );
        },
        error: (error) => {
          console.error(error);
        },
      });

    return () => {
      subscription.unsubscribe();
    };
  }, [graphqlClient, entityId, queryClient, queryKey]);
}

const getUpdatedComments = (
  previousComments: ListCommentsQuery | undefined,
  updatedComment: ListCommentItem
) =>
  produce(previousComments ?? {}, (previousComments) => {
    dottie.set(
      previousComments,
      'comments.items',
      previousComments?.comments?.items ?? []
    );

    previousComments.comments?.items.forEach((comment) => {
      if (comment && updatedComment?.commentRepliesId) {
        comment.replies?.items?.forEach((reply) => {
          if (reply && reply.id === updatedComment.id) {
            Object.assign(reply, updatedComment);
          }
        });
      } else {
        if (comment && comment.id === updatedComment?.id) {
          Object.assign(comment, updatedComment);
        }
      }
    });
  });
