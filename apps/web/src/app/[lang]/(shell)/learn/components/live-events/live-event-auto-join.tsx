'use client';
import { EntityItem } from '@/api/entities/types';
import { useCreateRsvp } from '@/api/events/rsvp/create';
import { useCleanPathname } from '@/hooks/use-clean-pathname';
import useStableCallback from '@/hooks/use-stable-callback';
import { useEffect } from 'react';
import {
  EntityLiveState,
  EventRsvpParentType,
  MeetupLiveState
} from '@/__generated__/API';
import { useGetEventRsvp } from '@/api/events/rsvp/read-client';
import { useSearchParams } from 'next/navigation';
import { useRouter } from '@/hooks/use-router';
import urlJoin from 'proper-url-join';

export type EventAutoRsvpProps = {
  parentId: string;
  parentType: EventRsvpParentType;
  startTime: string;
  liveState: EntityLiveState | MeetupLiveState | null | undefined;
};

export function EventAutoRsvp({
  parentId,
  parentType,
  startTime: eventStartTime,
  liveState: eventLiveState
}: EventAutoRsvpProps) {
  const { mutate: createRsvp } = useCreateRsvp();
  const { data: eventRsvp, isLoading: loadingRsvp } = useGetEventRsvp(parentId);
  const pathname = useCleanPathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const joinEvent = useStableCallback(() => {
    // Fire RSVP query without waiting to settle the promise.
    // Treat as a background task
    if (
      [EntityLiveState.LIVE, EntityLiveState.UPCOMING].includes(
        eventLiveState as EntityLiveState
      ) &&
      !eventRsvp
    ) {
      createRsvp({
        parentId,
        parentType,
        eventStartTime
      });
    }

    // Remove the 'join' query parameter
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.delete('join');

    router.replace(
      urlJoin(pathname, {
        query: Object.fromEntries(newSearchParams.entries())
      }),
      { scroll: false }
    );
  });

  useEffect(() => {
    if (!loadingRsvp && searchParams.get('join') === 'true') {
      joinEvent();
    }
  }, [eventRsvp, joinEvent, loadingRsvp, searchParams]);

  return null;
}
