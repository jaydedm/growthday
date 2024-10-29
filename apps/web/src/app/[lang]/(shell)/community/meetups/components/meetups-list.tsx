'use client';
import { Virtuoso } from 'react-virtuoso';
import { MeetupSelectedSet } from '../../../meetups/api/get/query-options';
import { MeetupCommunityCard } from './meetup-community-card';
import { Card } from '@mui/material';
import { MeetupCommunityCardSkeleton } from './meetup-community-card-skeleton';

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
  return (
    <Card>
      <Virtuoso
        useWindowScroll
        data={meetups}
        endReached={loadMore}
        itemContent={(index, meetup) => (
          <MeetupCommunityCard
            meetup={meetup}
            hideDivider={index === meetups.length - 1}
          />
        )}
        components={{
          Footer: () => {
            if (!hasNextPage) {
              return null;
            } else {
              return <MeetupCommunityCardSkeleton />;
            }
          }
        }}
      />
    </Card>
  );
}
