'use client';
import { useGetCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import { UserProfileSelectionSetResponse } from '@/app/[lang]/(shell)/profile/api/user-profile/read/query-options';
import useStableCallback from '@/hooks/use-stable-callback';
import { useCurrentLocale } from '@/i18n';
import { snackbarStore } from '@/stores/snackbar-store';
import Daily, {
  DailyCallOptions,
  DailyCustomTrayButtons,
  DailyLanguageSetting,
  DailyTheme
} from '@daily-co/daily-js';
import { useLingui } from '@lingui/react';
import { Box, rgbToHex, useTheme } from '@mui/material';
import { Theme } from '@mui/material/styles';
import { useRouter } from '@/hooks/use-router';
import urlJoin from 'proper-url-join';
import { useEffect, useRef } from 'react';
import { useGetMeetup } from '../../../api/get/get-client';
import { MeetupSelectedSet } from '../../../api/get/query-options';
import { meetupsStore } from '../../../store/meetups-store';
import { isHost } from '../../../utils/attendee-status';
import { isMeetupLive } from '../../../utils/meetup-state';
import { MeetupUpdater } from '../../components/details-page/meetup-updater';
import { EndMeetupDialog } from './end-meetup-dialog';
import { bindDialog, usePopupState } from 'material-ui-popup-state/hooks';
import endBlackIcon from '../assets/end-icon-black.svg';
import endWhiteIcon from '../assets/end-icon-white.svg';
import { useConfirmNavigation } from '@/providers/confirm-navigation-provider';

export type MeetingBaseProps = {
  meetup: MeetupSelectedSet;
  userProfile: UserProfileSelectionSetResponse | null | undefined;
  onEndMeetup?(): void;
};

const prebuiltHostname = process.env.NEXT_PUBLIC_DAILY_PREBUILT_DOMAIN;

export function MeetingBase({
  meetup,
  userProfile,
  onEndMeetup
}: MeetingBaseProps) {
  const parentRef = useRef<HTMLDivElement>(null);

  const token = meetupsStore.useTracked.token(meetup.slugId);
  const call = meetupsStore.useTracked.call(meetup.slugId);
  const setCall = meetupsStore.set.setCall;
  const profileImageUrl = userProfile?.profileImage?.url;

  const currentTheme = useTheme();
  const lang = useCurrentLocale();

  const getTheme = useStableCallback((theme: Theme): DailyTheme => {
    return {
      colors: {
        accent: rgbToHex(
          theme.palette.mode === 'dark'
            ? theme.palette.secondary.main
            : theme.palette.primary.main
        ),
        accentText: rgbToHex(theme.palette.primary.contrastText),
        background: rgbToHex(theme.palette.background.paper),
        backgroundAccent: rgbToHex(theme.palette.background.default),
        baseText: rgbToHex(theme.palette.text.primary),
        border: rgbToHex(theme.palette.divider),
        mainAreaBg: rgbToHex(theme.palette.background.default),
        mainAreaBgAccent: rgbToHex(theme.palette.background.paper),
        mainAreaText: rgbToHex(theme.palette.text.primary),
        supportiveText: rgbToHex(theme.palette.text.secondary)
      }
    } as const;
  });

  const cleanUp = useStableCallback(() => {
    meetupsStore.set.resetMeetup(meetup.slugId);
  });

  const lingui = useLingui();

  const hosting = isHost(meetup, userProfile?.publicProfileId);

  const getCustomTrayButtons = useStableCallback(
    (theme: Theme): DailyCustomTrayButtons => {
      const endIcon = urlJoin(
        window.location.origin,
        theme.palette.mode === 'dark' ? endWhiteIcon.src : endBlackIcon.src
      );
      return hosting
        ? {
            endMeeting: {
              iconPath: endIcon,
              iconPathDarkMode: endIcon,
              label: lingui.i18n.t({
                id: 'meetup.meeting.end-label',
                message: 'End Meeting'
              }),
              tooltip: lingui.i18n.t({
                id: 'meetup.meeting.end-tooltip',
                message: 'End the meeting for all participants'
              })
            }
          }
        : {};
    }
  );

  const joinMeeting = useStableCallback(() => {
    if (!isMeetupLive(meetup) || !meetup.roomUrl) {
      return;
    }
    const currentCall = Daily.getCallInstance();

    if (currentCall && !currentCall.isDestroyed()) {
      currentCall.destroy();
    }

    if (!parentRef.current) {
      return;
    }

    // Show leave button for host
    const newCall = Daily.createFrame(parentRef.current, {
      iframeStyle: {
        position: 'absolute',
        top: '0',
        left: '0',
        width: '100%',
        height: '100%',
        border: 'none'
      },
      showLeaveButton: true,
      showUserNameChangeUI: false,
      customTrayButtons: getCustomTrayButtons(currentTheme)
    });

    const url = new URL(meetup.roomUrl);
    if (prebuiltHostname) {
      url.hostname = prebuiltHostname;
    }

    const callOptions: DailyCallOptions = {
      url: url.toString(),
      lang: (lang || 'user') as DailyLanguageSetting,
      userName: userProfile?.displayName ?? '',
      theme: getTheme(currentTheme)
    };

    if (token) {
      // Needs to be set this way otherwise empty token is not handled by SDK
      callOptions.token = token;
    }

    // User data is sent over network after JSON serialise
    // Do not add any data if user profile image is not present
    if (profileImageUrl) {
      callOptions.userData = {
        avatar: profileImageUrl
      };
    }

    newCall.join(callOptions);
    setCall(meetup.slugId, newCall);

    // Show error when needed and reset call
    newCall.on('error', () => {
      snackbarStore.set.create(
        'error',
        lingui.i18n.t('error.something-went-wrong')
      );
      cleanUp();
    });

    // Reset state on leaving the call
    newCall.on('left-meeting', () => {
      cleanUp();
    });

    // Handle end meeting button click
    newCall.on('custom-button-click', (event) => {
      if (event.button_id === 'endMeeting') {
        onEndMeetup?.();
      }
    });
  });

  // Reset the call when page is left
  useEffect(() => {
    joinMeeting();
    return cleanUp;
  }, [cleanUp, joinMeeting]);

  // Update the theme of the call with system
  const updateTheme = useStableCallback((theme: Theme) => {
    if (call) {
      call.setTheme(getTheme(theme));
    }
    if (call?.meetingState() === 'joined-meeting') {
      call.updateCustomTrayButtons(getCustomTrayButtons(theme));
    }
  });

  const didRunOnMount = useRef(false);
  useEffect(() => {
    if (!didRunOnMount.current) {
      didRunOnMount.current = true;
    } else {
      updateTheme(currentTheme);
    }
  }, [currentTheme, updateTheme]);

  // Meeting call frame
  return (
    <Box
      position={'absolute'}
      top={0}
      left={0}
      right={0}
      bottom={0}
      ref={parentRef}
    />
  );
}

export type MeetingProps = {
  meetupSlug: MeetupSelectedSet['slugId'];
};

export function Meeting({ meetupSlug }: MeetingProps) {
  // Completely client side rendered - to reuse client cache
  const { data: meetup } = useGetMeetup(meetupSlug);
  const { data: currentUserProfile } = useGetCurrentUserProfile();

  const isJoined = meetupsStore.useTracked.isJoined(meetupSlug);

  // Check if meetup is in the correct state for a live meeting
  const shouldShowMeeting = !!(meetup && isMeetupLive(meetup) && isJoined);

  /**
   * Block navigation from this page via confirmation
   * Should ask for confirmation is the meetup corresponds to a live meeting
   * willConfirmNavigation = The current global state which indicates if the navigation will need confirmation
   * shouldShowMeeting = condition when the navigation should be blocked
   *
   * willConfirmNavigation and shouldShowMeeting can be out of sync since the global state is updated later in a side effect
   * When shouldShowMeeting is updated
   */
  const { willConfirm: willConfirmNavigation } =
    useConfirmNavigation(shouldShowMeeting);

  const router = useRouter();
  const onMeetingNotLive = useStableCallback(() => {
    router.replace(urlJoin('meetups', meetupSlug));
  });

  // when the meetup state is not live and navigation confirmation is not needed
  // navigate to the details page
  useEffect(() => {
    if (!shouldShowMeeting && !willConfirmNavigation) {
      onMeetingNotLive();
    }
  }, [onMeetingNotLive, shouldShowMeeting, willConfirmNavigation]);

  const endDialogState = usePopupState({
    variant: 'dialog'
  });

  const onEnd = useStableCallback(() => {
    endDialogState.open();
  });

  if (!shouldShowMeeting) {
    return null;
  }

  return (
    <Box height={'100%'} position={'relative'}>
      <MeetupUpdater slug={meetupSlug} />
      <EndMeetupDialog meetup={meetup} {...bindDialog(endDialogState)} />
      <MeetingBase
        meetup={meetup}
        userProfile={currentUserProfile}
        onEndMeetup={onEnd}
      />
    </Box>
  );
}
