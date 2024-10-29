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

  useEffect(() => {
    if (!loadMore) {
      return;
    }
    const lastItem = rowVirtualizer.getVirtualItems().at(-1);

    if (!lastItem) {
      return;
    }

    if (lastItem.index >= meetups.length - 1) {
      loadMore();
    }
  }, [loadMore, meetups.length, rowVirtualizer]);

  return (
    <Card>
      <Box
        style={{
          height: `${rowVirtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative'
        }}
      >
        {rowVirtualizer.getVirtualItems().map((virtualItem) => {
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
