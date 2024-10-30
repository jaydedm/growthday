'use client';

import { Loading } from '@/components/loading';
import { useGraphqlClient } from '@/libs/amplify/client';
import { Trans } from '@lingui/macro';
import { Typography } from '@mui/material';
import { useSuspenseInfiniteQuery } from '@tanstack/react-query';
import { Virtuoso } from 'react-virtuoso';
import {
  GetCommunityFeedArgs,
  getCommunityFeedInfiniteQueryFn,
  getCommunityFeedInfiniteQueryKey
} from '../api/community-feed';
import { CommunityFeedCard } from './feed-card';

interface CommunityFeedListProps {
  queryOptions: GetCommunityFeedArgs;
}

export const CommunityFeedList: React.FC<CommunityFeedListProps> = ({
  queryOptions
}) => {
  const graphqlClient = useGraphqlClient();

  const { data, error, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useSuspenseInfiniteQuery({
      initialPageParam: '',
      queryKey: getCommunityFeedInfiniteQueryKey(queryOptions),
      queryFn: getCommunityFeedInfiniteQueryFn(graphqlClient, queryOptions),
      getNextPageParam: (lastPage) => {
        return lastPage.pageParam;
      }
    });

  if (error) {
    return (
      <Typography color="error">
        <Trans id="community.feed.error">Error loading Community feed</Trans>
      </Typography>
    );
  }

  const Footer = () => {
    if (hasNextPage) {
      return <Loading />;
    }
  };

  return (
    <>
      <Virtuoso
        useWindowScroll
        data={data?.pages.flatMap((page) => page.items) || []}
        itemContent={(index, item) =>
          item ? (
            <CommunityFeedCard
              key={index}
              item={item}
              priority={index === 0 ? true : false}
            />
          ) : null
        }
        endReached={() => {
          if (hasNextPage) {
            fetchNextPage();
          }
        }}
        components={{ Footer }}
      />
    </>
  );
};
