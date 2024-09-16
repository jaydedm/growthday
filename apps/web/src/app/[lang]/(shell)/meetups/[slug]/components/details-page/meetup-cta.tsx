import { EntityItem } from '@/api/entities/types';
import LoadingButton from '@mui/lab/LoadingButton';
import { hasMeetupEnded, isMeetupLive } from '../../../utils/meetup-state';
import { Trans } from '@lingui/macro';
import { authStore } from '@/stores/auth-store';
import { usePathname, useSearchParams } from 'next/navigation';
import { useStartMeetup } from '../../../api/start';
import useStableCallback from '@/hooks/use-stable-callback';
import { useLingui } from '@lingui/react';
import { snackbarStore } from '@/stores/snackbar-store';
import { useJoinMeetup } from '../../../api/join';
import { meetupsStore } from '../../../store/meetups-store';

/**
 * Props for the StartButton component
 */
type StartButtonProps = Pick<MeetupsCtaProps, 'meetup'> & {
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
type JoinButtonProps = Pick<MeetupsCtaProps, 'meetup' | 'isHost'> & {
  onJoin(token?: string | null | undefined): void;
};

/**
 * JoinButton component for joining a meetup
 * @param redirectUrl - The URL to redirect to when joining the meetup
 */
function JoinButton({ onJoin: onSuccess, meetup, isHost }: JoinButtonProps) {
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
  const disabled = !isLoggedIn || !meetup.assets?.length;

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
export type MeetupsCtaProps = {
  meetup: EntityItem;
  isHost?: boolean;
};

/**
 * MeetupCta component for displaying the appropriate call-to-action button
 * @param meetup - The meetup object
 * @param isHost - Indicates if the current user is the host
 */
export function MeetupCta({ meetup, isHost }: MeetupsCtaProps) {
  const pathname = usePathname();
  const query = useSearchParams();

  const setCallToken = meetupsStore.set.setCallToken;
  const setIsJoined = meetupsStore.set.setJoined;

  const onJoin = useStableCallback((token?: string | null | undefined) => {
    if (token) {
      setCallToken(meetup.slugId, token);
    }
    setIsJoined(meetup.slugId, true);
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
    return <JoinButton meetup={meetup} isHost={isHost} onJoin={onJoin} />;
  }

  // Return null if neither condition is met
  return null;
}
