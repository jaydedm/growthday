'use client';
import { useCallback } from 'react';
import { useStreamGoingMeetups } from '../../api/search-client';
import { MeetupsList } from '../../components/meetups-list';
import { MeetupsSearchEmptyState } from '../../components/meetups-search-empty-state';
import { Trans } from '@lingui/macro';

export function GoingMeetupList() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useStreamGoingMeetups();

  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const meetups = data?.pages.flatMap((page) => page.meetups) ?? [];

  if (!meetups.length) {
    return (
      <MeetupsSearchEmptyState
        title={
          <Trans id="community.meetups.searchEmpty.goingTitle">
            You don&amp;t have any upcoming Meetups
          </Trans>
        }
        subtitle={
          <Trans id="community.meetups.searchEmpty.goingSubtitle">
            Explore what we have or start your own!
          </Trans>
        }
      />
    );
  }

  return <MeetupsList meetups={meetups} loadMore={loadMore} hasNextPage={hasNextPage} />;
}
