'use client';

import type { Client } from 'aws-amplify/data';
import type { Schema } from '@/schema';
import { authStore } from '@/stores/auth-store';
import {
  GrowthCoinTransactionSource,
  GrowthCoinTransactionSourceEvent,
} from '@/__generated__/API';
import dayjs from 'dayjs';

export const getMostRecentGrowthCoinTransactions = async ({
  graphqlClient,
  source,
  sourceEvent,
}: {
  graphqlClient: Client<Schema>;
  source: GrowthCoinTransactionSource;
  sourceEvent: GrowthCoinTransactionSourceEvent;
}) => {
  const userId = authStore.get.userId();

  const fetchMostRecentTransaction =
    graphqlClient.models.GrowthCoinTransaction.listGrowthCoinTransactionByOwnerAndCreatedAt(
      {
        owner: `${userId}::${userId}`,
      },
      { sortDirection: 'DESC', limit: 1 }
    );

  const fetchMostRecentTransactionBySourceEvent =
    graphqlClient.models.GrowthCoinTransaction.listGrowthCoinTransactionBySourceAndSourceEventAndCreatedAt(
      {
        source,
        sourceEventCreatedAt: {
          ge: {
            sourceEvent,
            createdAt: dayjs().startOf('day').toISOString(),
          },
        },
      },
      { sortDirection: 'DESC', limit: 1 }
    );

  const [
    mostRecentTransactionResponse,
    mostRecentTransactionBySourceEventResponse,
  ] = await Promise.all([
    fetchMostRecentTransaction,
    fetchMostRecentTransactionBySourceEvent,
  ]);

  if (
    mostRecentTransactionResponse.errors?.length ||
    mostRecentTransactionBySourceEventResponse.errors?.length
  ) {
    throw new Error('Request failed');
  }

  return {
    mostRecentTransaction: mostRecentTransactionResponse.data[0],
    mostRecentTransactionBySourceEvent:
      mostRecentTransactionBySourceEventResponse.data[0],
  };
};
