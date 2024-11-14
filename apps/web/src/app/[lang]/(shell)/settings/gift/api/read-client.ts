'use client'

import { useGraphqlClient } from "@/libs/amplify/client";
import { useSuspenseInfiniteQuery, useSuspenseQuery } from "@tanstack/react-query";
import { getGiftSubscriptionOfferingsQuery } from "./query-options";

export function useStreamGiftSubscriptionOfferings() {
  const graphqlClient = useGraphqlClient();

  return useSuspenseQuery(getGiftSubscriptionOfferingsQuery(graphqlClient));
}