import {
  PurchaseTeamMutationVariables,
  TeamSubscriptionState
} from '@/__generated__/API';
import { processPaymentIntent } from '@/api/purchase/stripe/intent';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useStripeSdk } from '@/libs/stripe/stripe-provider';
import type { Schema } from '@/schema';
import { useAuthStore } from '@/stores/auth-store-provider';
import {
  InfiniteData,
  useMutation,
  useQueryClient
} from '@tanstack/react-query';
import { produce } from 'immer';
import { v4 } from 'uuid';
import {
  getTeamQueryKey,
  ListTeamMemberPage,
  listTeamMembersQueryKey,
  Team,
  TeamMember
} from './read/query-options';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

export function usePurchaseTeam() {
  const authStore = useAuthStore();
  const userId = authStore.useTracked.userId();
  const { data: stripe } = useStripeSdk();
  const graphql = useGraphqlClient();
  const queryClient = useQueryClient();
  return useMutation({
    async mutationFn({
      paymentMethodId,
      ...input
    }: PurchaseTeamMutationVariables & { paymentMethodId: string }) {
      const { errors, data } = await graphql.mutations.purchaseTeam(input);

      throwGraphqlError(errors);

      if (data?.requiresAction) {
        if (!stripe) throw new Error('STRIPE_NOT_INITIALIZED');

        await processPaymentIntent(
          stripe,
          {
            id: data.stripeIntentId,
            type: data.stripeIntentType,
            clientSecret: data.stripeIntentClientSecret
          },
          paymentMethodId
        );

        // if payment intent succeeded, re-process purchase
        const result = await graphql.mutations.purchaseTeam({
          ...input,
          teamId: data.teamId,
          subscriptionId: data.subscriptionId,
          subscriptionItemId: data.subscriptionItemId,
          stripeIntentId: data.stripeIntentId,
          stripeIntentType: data.stripeIntentType
        });

        if (result.errors?.length) {
          throw result.errors;
        }

        return result.data;
      }

      return data;
    },
    async onSuccess(response, variables) {
      await queryClient.invalidateQueries({
        queryKey: getTeamQueryKey(userId ?? '')
      });
    }
  });
}

export function useInviteTeamMembers() {
  const authStore = useAuthStore();
  const userId = authStore.useTracked.userId();
  const graphql = useGraphqlClient();
  const queryClient = useQueryClient();

  return useMutation({
    async mutationFn(input: Schema['inviteTeamMembers']['args']) {
      const { errors, data } = await graphql.mutations.inviteTeamMembers(input);

      throwGraphqlError(errors);

      return data;
    },
    onMutate(input) {
      // Store the previous state
      const previousTeam = queryClient.getQueryData<Team>(
        getTeamQueryKey(userId ?? '')
      );
      const previousMembers = queryClient.getQueryData<
        InfiniteData<ListTeamMemberPage, string | null>
      >(listTeamMembersQueryKey(userId ?? ''));

      queryClient.setQueryData<Team | undefined>(
        getTeamQueryKey(userId ?? ''),
        (old) => {
          if (!old) {
            return old;
          }

          return produce(old, (draft) => {
            draft.usedSeats =
              (draft.usedSeats ?? 0) + (input.emails?.length ?? 0);
          });
        }
      );

      queryClient.setQueryData<
        InfiniteData<ListTeamMemberPage, string | null> | undefined
      >(listTeamMembersQueryKey(userId ?? ''), (old) => {
        if (!old) {
          return old;
        }

        return produce(old, (draft) => {
          const members: TeamMember[] = [];

          // Do not use map, since we are referring to multiple arrays together
          // This is not a simple transformation but instead an iteration
          input.emails?.forEach((email, index) => {
            members.push({
              id: v4(),
              owner: v4(),
              email,
              firstName: input.firstNames?.at(index) ?? '',
              lastName: input.lastNames?.at(index) ?? '',
              isProcessing: true,
              subscriptionState: TeamSubscriptionState.ACTIVE
            });
          });

          draft.pages.at(0)?.data.unshift(...members);
        });
      });

      // Return a context object with the previous state
      return { previousTeam, previousMembers };
    },
    onError(_, __, context) {
      // If there's an error, revert the optimistic update
      if (context?.previousTeam) {
        queryClient.setQueryData(
          getTeamQueryKey(userId ?? ''),
          context.previousTeam
        );
      }
      if (context?.previousMembers) {
        queryClient.setQueryData(
          listTeamMembersQueryKey(userId ?? ''),
          context.previousMembers
        );
      }
    }
  });
}
