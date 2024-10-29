import useStableCallback from '@/hooks/use-stable-callback';
import {
  InfiniteData,
  UseInfiniteQueryResult,
  useQueryClient
} from '@tanstack/react-query';
import { getMeetupQueryKey, MeetupSelectedSet } from './get/query-options';
import { produce, Draft } from 'immer';
import {
  ExploreMeetupsQueryKey,
  MeetupsSearchPaginatedResult
} from '../../community/meetups/api/query-options';

export function useUpdateMeetupInStore() {
  const queryClient = useQueryClient();

  return useStableCallback(
    async (
      slugId: MeetupSelectedSet['slugId'],
      updater: (old: Draft<MeetupSelectedSet>) => void
    ) => {
      const detailsQueryKey = getMeetupQueryKey(slugId);

      await Promise.all([
        queryClient.cancelQueries({ queryKey: detailsQueryKey }),
        queryClient.cancelQueries({ queryKey: ExploreMeetupsQueryKey })
      ]);

      const previousDetails = queryClient.getQueryData<
        MeetupSelectedSet | undefined
      >(detailsQueryKey);
      const previousExploreSearch = queryClient.getQueryData<
        InfiniteData<MeetupsSearchPaginatedResult> | undefined
      >(ExploreMeetupsQueryKey);

      queryClient.setQueryData<MeetupSelectedSet | undefined>(
        detailsQueryKey,
        (old) => {
          if (!old) {
            return old;
          }

          return produce(old, updater);
        }
      );

      queryClient.setQueryData<
        InfiniteData<MeetupsSearchPaginatedResult> | undefined
      >(ExploreMeetupsQueryKey, (old) => {
        if (!old) {
          return old;
        }

        return produce(old, (draft) => {
          for (const page of draft.pages) {
            for (const meetup of page.meetups) {
              if (meetup.slugId === slugId) {
                updater(meetup);
              }
            }
          }
        });
      });

      return {
        onError() {
          queryClient.setQueryData<MeetupSelectedSet | undefined>(
            detailsQueryKey,
            previousDetails
          );

          queryClient.setQueryData<
            InfiniteData<MeetupsSearchPaginatedResult> | undefined
          >(ExploreMeetupsQueryKey, previousExploreSearch);
        }
      };
    }
  );
}
