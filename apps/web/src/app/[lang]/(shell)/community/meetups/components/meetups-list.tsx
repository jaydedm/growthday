'use client';
import React, { useEffect } from 'react';
import { useWindowVirtualizer } from '@tanstack/react-virtual';
import { MeetupSelectedSet } from '../../../meetups/api/get/query-options';
import { MeetupCommunityCard } from './meetup-community-card';
import { Card, Box, useMediaQuery } from '@mui/material';
import { MeetupCommunityCardSkeleton } from './meetup-community-card-skeleton';
import { Theme } from '@mui/material/styles';

export type MeetupsListProps = {
  meetups: MeetupSelectedSet[];
  loadMore?(): void;
  hasNextPage?: boolean;
};

export function MeetupsList({
  meetups,
  loadMore,
  hasNextPage
}: MeetupsListProps) {
  const isSmallScreen = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('md')
  );

  const rowVirtualizer = useWindowVirtualizer({
    count: meetups.length + (hasNextPage ? 1 : 0),
    estimateSize: () => (isSmallScreen ? 300 : 150),
    overscan: 5
  });

  const items = rowVirtualizer.getVirtualItems();
  const lastItemIndex = items.at(-1)?.index ?? -1;

  useEffect(() => {
    if (!loadMore) {
      return;
    }
    if (lastItemIndex === -1) {
      return;
    }

    if (lastItemIndex >= meetups.length - 1) {
      loadMore();
    }
  }, [lastItemIndex, loadMore, meetups.length]);

  return (
    <Card>
      <Box
        style={{
          height: `${rowVirtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative'
        }}
      >
        {items.map((virtualItem) => {
          const isLoaderRow = virtualItem.index > meetups.length - 1;

          return (
            <Box
              key={virtualItem.key}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                transform: `translateY(${virtualItem.start}px)`
              }}
            >
              <Box
                data-index={virtualItem.index}
                ref={rowVirtualizer.measureElement}
              >
                {isLoaderRow ? (
                  <MeetupCommunityCardSkeleton hideDivider />
                ) : (
                  <MeetupCommunityCard
                    meetup={meetups[virtualItem.index]}
                    hideDivider={
                      !hasNextPage && virtualItem.index === meetups.length - 1
                    }
                  />
                )}
              </Box>
            </Box>
          );
        })}
      </Box>
    </Card>
  );
}
