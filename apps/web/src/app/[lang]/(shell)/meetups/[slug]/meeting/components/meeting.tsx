'use client';
import { useGetCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import { UserProfileSelectionSetResponse } from '@/app/[lang]/(shell)/profile/api/user-profile/read/query-options';
import useStableCallback from '@/hooks/use-stable-callback';
import { useCurrentLocale } from '@/i18n';
import { snackbarStore } from '@/stores/snackbar-store';
import Daily, {
  DailyCallOptions,
  DailyLanguageSetting,
  DailyTheme
} from '@daily-co/daily-js';
import { useLingui } from '@lingui/react';
import { Box, rgbToHex, useTheme } from '@mui/material';
import { Theme } from '@mui/material/styles';
import XMarkIcon from 'media-icons/raw/x-mark.svg';
import { useRouter } from 'next/navigation';
import urlJoin from 'proper-url-join';
import { useEffect, useRef } from 'react';
import { useEndMeetup } from '../../../api/end';
import { useGetMeetup } from '../../../api/get/get-client';
import { MeetupSelectedSet } from '../../../api/get/query-options';
import { meetupsStore } from '../../../store/meetups-store';
import { isHost } from '../../../utils/attendee-status';
import { isMeetupLive } from '../../../utils/meetup-state';
import { MeetupUpdater } from '../../components/details-page/meetup-updater';

export type MeetingBaseProps = {
  meetup: MeetupSelectedSet;
  userProfile: UserProfileSelectionSetResponse | null | undefined;
};

export function MeetingBase({ meetup, userProfile }: MeetingBaseProps) {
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
        accent: rgbToHex(theme.palette.primary.main),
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

  const router = useRouter();
  const cleanUp = useStableCallback(() => {
    meetupsStore.set.resetMeetup(meetup.slugId);
    router.replace(urlJoin('meetups', meetup.slugId));
  });

  const lingui = useLingui();

  const { mutate: endMeetup } = useEndMeetup();
  const hosting = isHost(meetup, userProfile?.publicProfileId);

  const handleEndMeeting = useStableCallback(() => {
    if (hosting && call) {
      endMeetup({ slugId: meetup.slugId });
    }
  });

  const joinMeeting = useStableCallback(() => {
    if (!isMeetupLive(meetup)) {
      return;
    }
    const currentCall = Daily.getCallInstance();

    if (currentCall && !currentCall.isDestroyed()) {
      currentCall.destroy();
    }

    if (!parentRef.current) {
      return;
    }

    const endIcon = urlJoin(window.location.origin, XMarkIcon.src);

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
      customTrayButtons: hosting
        ? {
            endMeeting: {
              iconPath: endIcon,
              iconPathDarkMode: endIcon,
              label: lingui.i18n.t('End Meeting'),
              tooltip: lingui.i18n.t('End the meeting for all participants')
            }
          }
        : {}
    });

    const callOptions: DailyCallOptions = {
      url: meetup.roomUrl ?? '',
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
        handleEndMeeting();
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
  });
  useEffect(() => {
    updateTheme(currentTheme);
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

  const router = useRouter();
  useEffect(() => {
    if (!isJoined) {
      router.replace(urlJoin('meetups', meetupSlug));
    }
  }, [isJoined, meetupSlug, router]);

  if (!meetup || !isMeetupLive(meetup) || !isJoined) {
    return null;
  }

  return (
    <>
      <MeetupUpdater slug={meetupSlug} />
      <MeetingBase meetup={meetup} userProfile={currentUserProfile} />
    </>
  );
}
