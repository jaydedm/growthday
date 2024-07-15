'use client';

import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useMutation } from '@tanstack/react-query';
import { getMostRecentGrowthCoinTransactions } from './read';
import {
  GrowthCoinTransactionSource,
  GrowthCoinTransactionSourceEvent,
} from '@/__generated__/API';
import { snackbarStore } from '@/stores/snackbar-store';
import { Box, Typography } from '@mui/material';
import { GrowthCoinIcon } from '@/assets/icons/growth-coins/growth-coin';
import { Trans } from '@lingui/macro';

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
};

export const useCreateGrowthCoinTransactionMutation = () => {
  const graphqlClient = useGraphqlClient();

  return useMutation({
    mutationFn: async (data: MutationData) => {
      const { coinsAdded, source, sourceEvent, shouldNotAddCoinsCallback } =
        data;

      const { mostRecentTransaction, mostRecentTransactionBySourceEvent } =
        await getMostRecentGrowthCoinTransactions({
          graphqlClient,
          source,
          sourceEvent,
        });

      const shouldNotAddCoins = shouldNotAddCoinsCallback?.({
        mostRecentTransaction,
        mostRecentTransactionBySourceEvent,
      });

      if (shouldNotAddCoins) return { shouldNotAddCoins };

      const startBalance = mostRecentTransaction?.endBalance ?? 0;
      const endBalance = startBalance + coinsAdded;

      const res = await graphqlClient.models.GrowthCoinTransaction.create({
        startBalance,
        endBalance,
        coinsAdded,
        source,
        sourceEvent,
        createdAt: new Date().toISOString(),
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

      snackbarStore.set.create(
        'success',
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <GrowthCoinIcon />
          <Typography variant="body2" sx={{ paddingLeft: '0.5rem' }}>
            <Trans id="growth-coin.create">
              {variables.coinsAdded > 0 && '+'}
              {variables.coinsAdded} Growthcoin
            </Trans>
          </Typography>
        </Box>
      );

      if (window.analytics) {
        window.analytics.track('Click', {
          element_id: variables.analyticsElementId,
          type: 'BUTTON',
          source: variables.source,
          sourceEvent: variables.sourceEvent,
          coinsAdded: variables.coinsAdded,
          description: 'Added Growth Coins',
        });
      }
    },
  });
};
