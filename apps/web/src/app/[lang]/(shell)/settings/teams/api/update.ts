import { TeamSubscriptionState } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useAuthStore } from '@/stores/auth-store-provider';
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
import { throwGraphqlError } from '@/utils/throw-graphql-error';

export function useCancelTeamMemberRenewals() {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();
  const authStore = useAuthStore();
  const userId = authStore.useTracked.userId();

  return useMutation({
    async mutationFn(input: Schema['cancelTeamMemberRenewals']['args']) {
      const { data, errors } =
        await graphqlClient.mutations.cancelTeamMemberRenewals(input);
      throwGraphqlError(errors);
      return data;
    },
    onMutate: async (input) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({
        queryKey: listTeamMembersQueryKey(userId ?? '')
      });

      // Snapshot the previous value
      const previousTeamMembers = queryClient.getQueryData<
        InfiniteData<ListTeamMemberPage>
      >(listTeamMembersQueryKey(userId ?? ''));

      input.ids?.map((id) => {
        if (!id) {
          return;
        }
        // Optimistically update to the new value
        queryClient.setQueryData<InfiniteData<ListTeamMemberPage>>(
          listTeamMembersQueryKey(userId ?? ''),
          (old) => {
            if (!old) {
              return old;
            }

            return produce(old, (draft) => {
              if (!draft) return;
              draft.pages.forEach((page) => {
                page.data.forEach((member) => {
                  if (id === member.id) {
                    member.subscriptionState = TeamSubscriptionState.CANCELED;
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
        listTeamMembersQueryKey(userId ?? ''),
        context?.previousTeamMembers
      );
    }
  });
}

export type PurchaseTeamMutationInput = Schema['purchaseTeamSeats']['args'];

export function usePurchaseTeamSeats() {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();
  const authStore = useAuthStore();
  const userId = authStore.useTracked.userId();

  return useMutation({
    async mutationFn(input: PurchaseTeamMutationInput) {
      const { data, errors } =
        await graphqlClient.mutations.purchaseTeamSeats(input);

      throwGraphqlError(errors);

      return data;
    },
    onSuccess(_, input) {
      queryClient.setQueryData<Team | undefined>(
        getTeamQueryKey(userId ?? ''),
        (old) => {
          if (!old) {
            return old;
          }

          return produce(old, (draft) => {
            draft.totalSeats = input.totalSeats;
          });
        }
      );
    }
  });
}
