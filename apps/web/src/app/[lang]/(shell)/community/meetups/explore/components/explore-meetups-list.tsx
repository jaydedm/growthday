'use client';
import { useCallback } from 'react';
import { useStreamExploreMeetups } from '../../api/search-client';
import { MeetupsList } from '../../components/meetups-list';
import { MeetupsSearchEmptyState } from '../../components/meetups-search-empty-state';
import { Trans } from '@lingui/macro';

export function ExploreMeetupsList() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useStreamExploreMeetups();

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
          <Trans id="community.meetups.searchEmpty.exploreTitle">
            Want to host your own Meetup?
          </Trans>
        }
        subtitle={
          <Trans id="community.meetups.searchEmpty.exploreSubtitle">
            Follow the easy step and get started!
          </Trans>
        }
        hideExplore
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
