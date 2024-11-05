'use client';

import { Loading } from '@/components/loading';
import { useGraphqlClient } from '@/libs/amplify/client';
import { Trans } from '@lingui/macro';
import { Box, Typography } from '@mui/material';
import { useSuspenseInfiniteQuery } from '@tanstack/react-query';
import { Virtuoso, VirtuosoProps } from 'react-virtuoso';
import {
  GetCommunityFeedArgs,
  getCommunityFeedInfiniteQueryFn,
  getCommunityFeedInfiniteQueryKey,
  selectCommunityFeedInfiniteQueryData
} from '../api/community-feed';
import { CommunityFeedCard } from './feed-card';
import { compact } from 'lodash-es';

interface CommunityFeedListProps {
  queryOptions: GetCommunityFeedArgs;
}

const Footer: NonNullable<
  VirtuosoProps<unknown, { hasNextPage?: boolean }>['components']
>['Footer'] = ({ context }) => {
  if (context?.hasNextPage) {
    return <Loading />;
  }
};

export const CommunityFeedList: React.FC<CommunityFeedListProps> = ({
  queryOptions
}) => {
  const graphqlClient = useGraphqlClient();

  const { data, error, hasNextPage, fetchNextPage } =
    useSuspenseInfiniteQuery({
      initialPageParam: '',
      queryKey: getCommunityFeedInfiniteQueryKey(queryOptions),
      queryFn: getCommunityFeedInfiniteQueryFn(graphqlClient, queryOptions),
      getNextPageParam: (lastPage) => {
        return lastPage.pageParam;
      },
      select: selectCommunityFeedInfiniteQueryData,
      refetchOnMount: true
    });

  if (error) {
    return (
      <Typography color="error">
        <Trans id="community.feed.error">Error loading Community feed</Trans>
      </Typography>
    );
  }

  return (
    <>
      <Virtuoso
        context={{ hasNextPage }}
        useWindowScroll
        data={data || []}
        itemContent={(index, item) =>
          item ? (
            <CommunityFeedCard
              key={index}
              item={item}
              priority={index === 0 ? true : false}
            />
          ) : (
            // Cannot have zero sized items
            <Box minHeight={0.1} />
          )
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
