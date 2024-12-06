import {
  TeamSubscriptionState,
} from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import {
  useMutation,
  useQueryClient,
  InfiniteData
} from '@tanstack/react-query';
import {
  listTeamMembersQueryKey,
  ListTeamMemberPage,
  getTeamQueryKey,
  Team
} from './read/query-options';
import { produce } from 'immer';
import type { Schema } from '@/schema';

export function useCancelTeamMemberRenewals() {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();

  return useMutation({
    async mutationFn(input: Schema['cancelTeamMemberRenewals']['args']) {
      const { data, errors } =
        await graphqlClient.mutations.cancelTeamMemberRenewals(input);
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

      input.uuids?.map((uuid) => {
        if (!uuid) {
          return;
        }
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
                  if (uuid === member.uuid) {
                    member.subscriptionState =
                      TeamSubscriptionState.CANCELED;
                  }
                });
              });
            });
          }
        );
      });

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

export type PurchaseTeamMutationInput = Schema['purchaseTeamSeats']['args'];

export function usePurchaseTeamSeats() {
  const graphqlClient = useGraphqlClient();

  return useMutation({
    async mutationFn(input: PurchaseTeamMutationInput) {
      const { data, errors } =
        await graphqlClient.mutations.purchaseTeamSeats(input);

      if (errors) {
        throw errors;
      }

      return data;
    },
  });
}
