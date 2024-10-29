'use client';
import { useCallback } from 'react';
import { useStreamHostingMeetups } from '../../api/search-client';
import { MeetupsSearchEmptyState } from '../../components/meetups-search-empty-state';
import { Trans } from '@lingui/macro';
import { MeetupsList } from '../../components/meetups-list';

export function HostingMeetupList() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useStreamHostingMeetups();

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
          <Trans id="community.meetups.searchEmpty.hostingTitle">
            Want to host your own Meetup?
          </Trans>
        }
        subtitle={
          <Trans id="community.meetups.searchEmpty.hostingSubtitle">
            Follow the easy step and get started!
          </Trans>
        }
      />
    );
  }

  return (
    <MeetupsList
      meetups={meetups}
      loadMore={loadMore}
      hasNextPage={hasNextPage}
    />
  );
}
