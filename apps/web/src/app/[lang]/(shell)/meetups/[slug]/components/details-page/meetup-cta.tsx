'use client';
import LoadingButton from '@mui/lab/LoadingButton';
import { hasMeetupEnded, isMeetupLive } from '../../../utils/meetup-state';
import { Trans } from '@lingui/macro';
import { authStore } from '@/stores/auth-store';
import { useStartMeetup } from '../../../api/start';
import useStableCallback from '@/hooks/use-stable-callback';
import { useLingui } from '@lingui/react';
import { snackbarStore } from '@/stores/snackbar-store';
import { useJoinMeetup } from '../../../api/join';
import { meetupsStore } from '../../../store/meetups-store';
import { useGetEntity } from '@/api/entities/use-get-entity';
import { isAttending, isHost } from '../../../utils/attendee-status';
import { useCreateRsvp } from '@/api/events/rsvp/create';
import { useRouter } from 'next/navigation';
import urlJoin from 'proper-url-join';
import { useStreamEventRsvp } from '@/api/events/rsvp/read-client';
import { useStreamCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import { MeetupSelectedSet } from '../../../api/get/query-options';
import { useGetMeetup } from '../../../api/get/get-client';
import { useDeleteRsvp } from '@/api/events/rsvp/delete';
import { EventRsvpParentType } from '@/__generated__/API';

type CancelRsvpButtonProps = Pick<MeetupsCtaWithEntityProps, 'meetup'>;

function CancelRsvpButton({ meetup }: CancelRsvpButtonProps) {
  const { mutate: deleteRsvp, isPending } = useDeleteRsvp();
  const lingui = useLingui();

  const handleClick = useStableCallback(() => {
    deleteRsvp(
      { parentId: meetup.slugId, isMeetup: true },
      {
        onError() {
          snackbarStore.set.create(
            'error',
            lingui.i18n.t('error.something-went-wrong')
          );
        }
      }
    );
  });

  return (
    <LoadingButton loading={isPending} onClick={handleClick}>
      <Trans id="meetups.details.cancel-rsvp-button">Cancel RSVP</Trans>
    </LoadingButton>
  );
}

type RsvpButtonProps = Pick<MeetupsCtaWithEntityProps, 'meetup'>;

function RsvpButton({ meetup }: RsvpButtonProps) {
  const isLoggedIn = authStore.useTracked.isSignedIn();
  const { mutate: rsvp, isPending } = useCreateRsvp();
  const lingui = useLingui();

  const handleClick = useStableCallback(() => {
    rsvp(
      {
        parentId: meetup.slugId,
        parentType: EventRsvpParentType.MEETUP,
        eventStartTime: meetup.startTime
      },
      {
        onError() {
          snackbarStore.set.create(
            'error',
            lingui.i18n.t('error.something-went-wrong')
          );
        }
      }
    );
  });

  return (
    <LoadingButton
      disabled={!isLoggedIn}
      loading={isPending}
      onClick={handleClick}
    >
      <Trans id="meetups.details.rsvp-button">RSVP</Trans>
    </LoadingButton>
  );
}

/**
 * Props for the StartButton component
 */
type StartButtonProps = Pick<MeetupsCtaWithEntityProps, 'meetup'> & {
  onJoin(token?: string | null | undefined): void;
};

/**
 * StartButton component for initiating a meetup
 * @param meetup - The meetup object
 * @param redirectUrl - The URL to redirect to after starting the meetup
 */
function StartButton({ meetup, onJoin: onSuccess }: StartButtonProps) {
  const isLoggedIn = authStore.useTracked.isSignedIn();
  const { mutate: start, isPending } = useStartMeetup();
  const lingui = useLingui();

  const handleClick = useStableCallback(() => {
    start(
      {
        slugId: meetup.slugId
      },
      {
        onSuccess: (data) => onSuccess(data?.token),
        onError() {
          snackbarStore.set.create(
            'error',
            lingui.i18n.t('error.something-went-wrong')
          );
        }
      }
    );
  });

  return (
    <LoadingButton
      disabled={!isLoggedIn}
      loading={isPending}
      onClick={handleClick}
    >
      <Trans id="meetups.details.start-button">Start Meetup</Trans>
    </LoadingButton>
  );
}

/**
 * Props for the JoinButton component
 */
type JoinButtonProps = Pick<MeetupsCtaWithEntityProps, 'meetup'> & {
  onJoin(token?: string | null | undefined): void;
};

/**
 * JoinButton component for joining a meetup
 * @param redirectUrl - The URL to redirect to when joining the meetup
 */
function JoinButton({ onJoin: onSuccess, meetup }: JoinButtonProps) {
  const isLoggedIn = authStore.useTracked.isSignedIn();
  const { mutate: joinMeetup, isPending } = useJoinMeetup();
  const lingui = useLingui();

  const handleClick = useStableCallback(() => {
    joinMeetup(
      {
        slugId: meetup.slugId
      },
      {
        onSuccess: (data) => onSuccess(data?.token),
        onError() {
          snackbarStore.set.create(
            'error',
            lingui.i18n.t('error.something-went-wrong')
          );
        }
      }
    );
  });

  // Disable if not logged on, or if no room URL is present
  const disabled = !isLoggedIn || !meetup.roomUrl;

  return (
    <LoadingButton
      disabled={disabled}
      loading={isPending}
      onClick={handleClick}
    >
      <Trans id="meetups.details.join-button">Join Meetup</Trans>
    </LoadingButton>
  );
}

/**
 * Props for the MeetupCta component
 */
export type MeetupsCtaWithEntityProps = {
  meetup: MeetupSelectedSet;
  isHost?: boolean;
  hasRsvpd?: boolean;
};

/**
 * Base component for displaying the appropriate call-to-action button
 * @param meetup - The meetup object
 * @param isHost - Indicates if the current user is the host
 * @param hasRsvpd - Check if user is attending the call. Used to show rsvp button
 */
export function MeetupCtaWithEntity({
  meetup,
  isHost,
  hasRsvpd
}: MeetupsCtaWithEntityProps) {
  const setCallToken = meetupsStore.set.setCallToken;
  const setIsJoined = meetupsStore.set.setJoined;
  const router = useRouter();

  const onJoin = useStableCallback((token?: string | null | undefined) => {
    if (token) {
      setCallToken(meetup.slugId, token);
    }
    setIsJoined(meetup.slugId, true);
    router.push(urlJoin('meetups', meetup.slugId, 'meeting'));
  });

  const isLive = isMeetupLive(meetup);
  const hasEnded = hasMeetupEnded(meetup);

  // No CTA for ended meetups
  if (hasEnded) {
    return null;
  }

  // Render StartButton for non-live meetups if user is host
  if (isHost && !isLive) {
    return <StartButton onJoin={onJoin} meetup={meetup} />;
  }

  // Render JoinButton for live meetups
  if (isLive) {
    return <JoinButton meetup={meetup} onJoin={onJoin} />;
  }
  // Render Rsvp button if not rsvp'd
  if (!hasRsvpd) {
    return <RsvpButton meetup={meetup} />;
  } else {
    return <CancelRsvpButton meetup={meetup} />;
  }

  // Return null if neither condition is met
  return null;
}

/**
 * Props for the MeetupCta component. Streams queries and renders the base component
 */
export type MeetupsCtaProps = {
  meetupSlug: MeetupSelectedSet['slugId'];
};

export function MeetupCta({ meetupSlug }: MeetupsCtaProps) {
  const { data: meetup } = useGetMeetup(meetupSlug);

  const { data: eventRsvp } = useStreamEventRsvp(meetupSlug);
  const { data: currentUserProfile } = useStreamCurrentUserProfile();

  if (!meetup) {
    return null;
  }

  return (
    <MeetupCtaWithEntity
      meetup={meetup}
      isHost={isHost(meetup, currentUserProfile?.publicProfileId)}
      hasRsvpd={isAttending(eventRsvp)}
    />
  );
}
