import { EntityItem } from '@/api/entities/types';
import useStableCallback from '@/hooks/use-stable-callback';
import { rgbToHex, Box, useTheme } from '@mui/material';
import { useRef, useEffect, useMemo } from 'react';
import { meetupsStore } from '../../../store/meetups-store';
import { useGetCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import Daily, {
  DailyCallOptions,
  DailyLanguageSetting,
  DailyTheme
} from '@daily-co/daily-js';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import { Theme } from '@mui/material/styles';
import { useS3Images } from '@/hooks/use-s3-images';
import { useEndMeetup } from '../../../api/end';
import urlJoin from 'proper-url-join';
import XMarkIcon from 'media-icons/raw/x-mark.svg';
import { AssetType } from '@/__generated__/API';

export type MeetingProps = {
  meetup: EntityItem;
  lang: string;
  isHost?: boolean;
};

export function Meeting({ meetup, lang, isHost }: MeetingProps) {
  const parentRef = useRef<HTMLDivElement>(null);
  const token = meetupsStore.useTracked.token(meetup.slugId);
  const call = meetupsStore.useTracked.call(meetup.slugId);
  const setCall = meetupsStore.set.setCall;
  const { data: userProfile } = useGetCurrentUserProfile();
  const [{ data: profileImageUrl }] = useS3Images(
    userProfile?.profileImage?.s3Key
  );
  const currentTheme = useTheme();

  const roomUrl = useMemo(
    () =>
      meetup.assets?.find(
        (asset) => asset.assetType === AssetType.LIVE_ROOM_URL
      )?.locator ?? undefined,
    [meetup.assets]
  );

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

  const cleanUp = useStableCallback(() => {
    meetupsStore.set.resetMeetup(meetup.slugId);
  });

  const lingui = useLingui();

  const { mutate: endMeetup } = useEndMeetup();

  const handleEndMeeting = useStableCallback(() => {
    if (isHost && call) {
      endMeetup({ slugId: meetup.slugId });
    }
  });

  const joinMeeting = useStableCallback(() => {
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
      customTrayButtons: isHost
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
      url: roomUrl,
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
        avatar: profileImageUrl?.url.href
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
