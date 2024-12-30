'use client';

import {
  GrowthCoinTransactionSource,
  GrowthCoinTransactionSourceEvent
} from '@/__generated__/API';
import { GrowthCoinIcon } from '@/assets/icons/growth-coins/growth-coin';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useAuthStore } from '@/stores/auth-store-provider';
import { snackbarStore } from '@/stores/snackbar-store';
import { Plural } from '@lingui/macro';
import { useMutation } from '@tanstack/react-query';
import { getMostRecentGrowthCoinTransactions } from './read';

export type ShouldNotAddCoinsCallback = (
  mostRecentGrowthCoinTransaction: Awaited<
    ReturnType<typeof getMostRecentGrowthCoinTransactions>
  >
) => boolean;

type MutationData = {
  coinsAdded: number;
  source: GrowthCoinTransactionSource;
  sourceEvent: GrowthCoinTransactionSourceEvent;
  analyticsElementId: string;
  shouldNotAddCoinsCallback?: ShouldNotAddCoinsCallback;
  noSuccessMessage?: boolean;
};

export const useCreateGrowthCoinTransactionMutation = () => {
  const authStore = useAuthStore();
  const graphqlClient = useGraphqlClient();
  const userId = authStore.useTracked.userId() ?? '';

  return useMutation({
    mutationFn: async (data: MutationData) => {
      const { coinsAdded, source, sourceEvent, shouldNotAddCoinsCallback } =
        data;

      const {
        mostRecentTransaction,
        mostRecentTransactionBySource,
        mostRecentTransactionBySourceEvent
      } = await getMostRecentGrowthCoinTransactions({
        graphqlClient,
        source,
        sourceEvent,
        owner: userId
      });

      const shouldNotAddCoins = shouldNotAddCoinsCallback?.({
        mostRecentTransaction,
        mostRecentTransactionBySource,
        mostRecentTransactionBySourceEvent
      });

      if (shouldNotAddCoins) return { shouldNotAddCoins };

      const startBalance = mostRecentTransaction?.endBalance ?? 0;
      const endBalance = startBalance + coinsAdded;

      const res = await graphqlClient.models.GrowthCoinTransaction.create({
        owner: authStore.get.userId(),
        startBalance,
        endBalance,
        coinsAdded,
        source,
        sourceEvent,
        createdAt: new Date().toISOString()
      });

      if (res.errors?.length) {
        throw new Error('Failed to add coins');
      }
    },
    onError: (err) => {
      console.error(err);
    },
    onSuccess: (data, variables) => {
      if (data?.shouldNotAddCoins) return;

      if (!variables?.noSuccessMessage) {
        snackbarStore.set.create(
          'success',
          <Plural
            id="growth-coin.create"
            value={variables.coinsAdded}
            one="+# Growth Coin"
            other="+# Growth Coins"
          />,
          {
            icon: <GrowthCoinIcon />
          }
        );
      }

      if (window.analytics) {
        window.analytics.track('Click', {
          element_id: variables.analyticsElementId,
          type: 'BUTTON',
          source: variables.source,
          sourceEvent: variables.sourceEvent,
          coinsAdded: variables.coinsAdded,
          description: 'Added Growth Coins'
        });
      }
    },
    scope: {
      id: 'growth-coins'
    }
  });
};
