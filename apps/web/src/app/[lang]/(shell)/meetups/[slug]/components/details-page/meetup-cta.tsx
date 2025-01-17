'use client';
import { EventRsvpParentType } from '@/__generated__/API';
import { useCreateRsvp } from '@/api/events/rsvp/create';
import { useStreamEventRsvp } from '@/api/events/rsvp/read-client';
import { useStreamCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import { useUpdateUserAttributes } from '@/app/[lang]/(shell)/settings/sign-in-and-security/api/user-attributes/update';
import { useRouter } from '@/hooks/use-router';
import useStableCallback from '@/hooks/use-stable-callback';
import { useAuthStore } from '@/stores/auth-store-provider';
import { snackbarStore } from '@/stores/snackbar-store';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';
import { ButtonProps, CircularProgress } from '@mui/material';
import dayjs from 'dayjs';
import { bindDialog, usePopupState } from 'material-ui-popup-state/hooks';
import urlJoin from 'proper-url-join';
import { useMemo } from 'react';
import { useGetMeetup } from '../../../api/get/get-client';
import { MeetupSelectedSet } from '../../../api/get/query-options';
import { useJoinMeetup } from '../../../api/join';
import { useStartMeetup } from '../../../api/start';
import { meetupsStore } from '../../../store/meetups-store';
import { isAttending, isHost } from '../../../utils/attendee-status';
import {
  hasMeetupEnded,
  isMeetupCanceled,
  isMeetupLive
} from '../../../utils/meetup-state';
import { CommunityGuidelinesDialog } from './community-guidelines-dialog';
import { RsvpCelebrationDialog } from './rsvp-celebration-dialog';

type RsvpButtonProps = Pick<
  MeetupsCtaWithEntityProps,
  'meetup' | 'buttonVariant' | 'buttonSize'
> & { onRsvp?(): void };

function RsvpButton({
  meetup,
  buttonVariant,
  buttonSize,
  onRsvp
}: RsvpButtonProps) {
  const authStore = useAuthStore();
  const isLoggedIn = authStore.useTracked.isSignedIn();
  const { mutate: rsvp, isPending } = useCreateRsvp({
    onError() {
      snackbarStore.set.create(
        'error',
        lingui.i18n.t('error.something-went-wrong')
      );
    },
    onSuccess() {
      console.log('Creating RSVP');
      onRsvp?.();
    }
  });
  const lingui = useLingui();

  const handleClick = useStableCallback(() => {
    rsvp({
      parentId: meetup.slugId,
      parentType: EventRsvpParentType.MEETUP,
      eventStartTime: meetup.startTime
    });
  });

  return (
    <LoadingButton
      variant={buttonVariant}
      size={buttonSize}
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
type StartButtonProps = Pick<
  MeetupsCtaWithEntityProps,
  'meetup' | 'buttonVariant' | 'buttonSize'
> & {
  onJoin(token?: string | null | undefined): void;
};

/**
 * StartButton component for initiating a meetup
 * @param meetup - The meetup object
 * @param redirectUrl - The URL to redirect to after starting the meetup
 */
function StartButton({
  meetup,
  onJoin: onSuccess,
  buttonVariant,
  buttonSize
}: StartButtonProps) {
  const authStore = useAuthStore();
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
      variant={buttonVariant}
      size={buttonSize}
    >
      <Trans id="meetups.details.start-button">Start</Trans>
    </LoadingButton>
  );
}

/**
 * Props for the JoinButton component
 */
type JoinButtonProps = Pick<
  MeetupsCtaWithEntityProps,
  'meetup' | 'buttonVariant' | 'buttonSize'
> & {
  onJoin(token?: string | null | undefined): void;
};

/**
 * JoinButton component for getting the user to acknolwedge community agreements
 * @param redirectUrl - The URL to redirect to when joining the meetup
 */
function JoinButton({
  meetup,
  buttonVariant,
  buttonSize,
  onJoin: onSuccess
}: JoinButtonProps) {
  const authStore = useAuthStore();
  const isLoggedIn = authStore.useTracked.isSignedIn();
  const lingui = useLingui();
  const communityGuidelinesDialogState = usePopupState({ variant: 'dialog' });
  const { mutate: joinMeetup, isPending } = useJoinMeetup();

  const user = authStore.useTracked.user();
  const userCommunityTermsAck = user?.['custom:community_terms_ack'];

  const handleClick = useStableCallback(() => {
    if (!userCommunityTermsAck) {
      communityGuidelinesDialogState.open();
    } else {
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
    }
  });

  // Disable if not logged on, or if no room URL is present
  const disabled = !isLoggedIn || !meetup.roomUrl;
  const { mutateAsync: updateAttributes, isPending: isAcceptingGuidelines, isSuccess } =
    useUpdateUserAttributes();

  const handleUpdateAttributes = async (attributes: any) => {
    try {
      await updateAttributes(attributes, {
        onSuccess: () => {
          communityGuidelinesDialogState.close();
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
        },

        onError: (error) => {
          // Handle error here
          console.error('Failed to update attributes:', error);
        }
      });
    } catch (error) {
      console.error('Error while updating attributes:', error);
    }
  };

  return (
    <>
      <CommunityGuidelinesDialog
        isAcceptingGuidelines={isAcceptingGuidelines}
        isSuccess={isSuccess}
        {...bindDialog(communityGuidelinesDialogState)}
        onAccept={() =>
          handleUpdateAttributes({
            userAttributes: {
              'custom:community_terms_ack': dayjs
                .tz(new Date())
                .format('YYYY-MM-DD HH:mm:ss Z')
                .replace(/([+-]\d{2}):(\d{2})$/, '$1$2')
            }
          })
        }
      />
      <LoadingButton
        disabled={disabled}
        onClick={handleClick}
        loading={isPending}
        variant={buttonVariant}
        size={buttonSize}
      >
        <Trans id="meetups.details.join-button">Join</Trans>
      </LoadingButton>
    </>
  );
}

/**
 * Props for the MeetupCta component
 */
export type MeetupsCtaWithEntityProps = {
  meetup: MeetupSelectedSet;
} & Pick<MeetupsCtaProps, 'buttonVariant' | 'buttonSize'>;

/**
 * Base component for displaying the appropriate call-to-action button
 * @param meetup - The meetup object
 * @param buttonVariant - Button styling variant
 */
export function MeetupCtaWithEntity({
  meetup,
  buttonVariant,
  buttonSize
}: MeetupsCtaWithEntityProps) {
  const { data: eventRsvp } = useStreamEventRsvp(meetup.slugId);
  const { data: currentUserProfile } = useStreamCurrentUserProfile();
  const host = isHost(meetup, currentUserProfile?.publicProfileId);
  const hasRsvpd = isAttending(eventRsvp);

  const setCallToken = meetupsStore.set.setCallToken;
  const setIsJoined = meetupsStore.set.setJoined;
  const router = useRouter();
  const rsvpDialog = usePopupState({ variant: 'dialog' });

  const onRsvp = useStableCallback(() => rsvpDialog.open());

  const onJoin = useStableCallback((token?: string | null | undefined) => {
    if (token) {
      setCallToken(meetup.slugId, token);
    }
    setIsJoined(meetup.slugId, true);
    router.push(urlJoin('meetups', meetup.slugId, 'meeting'));
  });

  const isLive = isMeetupLive(meetup);
  const hasEnded = hasMeetupEnded(meetup);
  const isCanceled = isMeetupCanceled(meetup);

  const button = useMemo(() => {
    // No CTA for ended or canceled meetups
    if (hasEnded || isCanceled) {
      return null;
    }

    // Render StartButton for non-live meetups if user is host
    if (host && !isLive) {
      return <StartButton onJoin={onJoin} meetup={meetup} />;
    }

    // Render JoinButton for live meetups
    if (isLive) {
      return (
        <JoinButton
          buttonVariant={buttonVariant}
          buttonSize={buttonSize}
          meetup={meetup}
          onJoin={onJoin}
        />
      );
    }
    // Render Rsvp button if not rsvp'd
    if (!hasRsvpd) {
      return (
        <RsvpButton
          buttonVariant={buttonVariant}
          buttonSize={buttonSize}
          meetup={meetup}
          onRsvp={onRsvp}
        />
      );
    } else {
      return null;
    }
  }, [
    buttonVariant,
    buttonSize,
    hasEnded,
    hasRsvpd,
    host,
    isCanceled,
    isLive,
    meetup,
    onJoin,
    onRsvp
  ]);

  return (
    <>
      <RsvpCelebrationDialog meetup={meetup} {...bindDialog(rsvpDialog)} />
      {button}
    </>
  );
}

/**
 * Props for the MeetupCta component. Streams queries and renders the base component
 */
export type MeetupsCtaProps = {
  meetupSlug: MeetupSelectedSet['slugId'];
  buttonVariant?: ButtonProps['variant'];
  buttonSize?: ButtonProps['size'];
};

export function MeetupCta({
  meetupSlug,
  buttonVariant,
  buttonSize
}: MeetupsCtaProps) {
  const { data: meetup } = useGetMeetup(meetupSlug);

  if (!meetup) {
    return null;
  }

  return (
    <MeetupCtaWithEntity
      buttonVariant={buttonVariant}
      buttonSize={buttonSize}
      meetup={meetup}
    />
  );
}
