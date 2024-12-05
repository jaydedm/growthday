import {
  TeamMemberSubscriptionState,
  UpdateTeamMemberInput
} from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import {
  useMutation,
  useQueryClient,
  InfiniteData
} from '@tanstack/react-query';
import {
  listTeamMembersQueryKey,
  ListTeamMemberPage
} from './read/query-options';
import { produce } from 'immer';

export function useCancelTeamMemberRenewal() {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();

  return useMutation({
    async mutationFn(input: Pick<UpdateTeamMemberInput, 'uuid'>) {
      const { data, errors } = await graphqlClient.models.TeamMember.update({
        ...input,
        subscriptionState: TeamMemberSubscriptionState.CANCELED
      });
      if (errors?.length) {
        throw errors;
      }
      return data;
    },
    onMutate: async (input) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: listTeamMembersQueryKey() });

      // Snapshot the previous value
      const previousTeamMembers = queryClient.getQueryData<
        InfiniteData<ListTeamMemberPage>
      >(listTeamMembersQueryKey());

      // Optimistically update to the new value
      queryClient.setQueryData<InfiniteData<ListTeamMemberPage>>(
        listTeamMembersQueryKey(),
        (old) => {
          if (!old) {
            return old;
          }

          return produce(old, (draft) => {
            if (!draft) return;
            draft.pages.forEach((page) => {
              page.data.forEach((member) => {
                if (input.uuid === member.uuid) {
                  member.subscriptionState =
                    TeamMemberSubscriptionState.CANCELED;
                }
              });
            });
          });
        }
      );

      // Return a context object with the snapshotted value
      return { previousTeamMembers };
    },
    onError: (_, __, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      queryClient.setQueryData<InfiniteData<ListTeamMemberPage>>(
        listTeamMembersQueryKey(),
        context?.previousTeamMembers
      );
    }
  });
}
