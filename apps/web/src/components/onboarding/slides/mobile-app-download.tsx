'use client';

import androidImage from '@/assets/images/android-app-download.webp';
import iosImage from '@/assets/images/ios-app-download.webp';
import { AspectRatio } from '@/components/aspect-ratio';
import { useAppStore } from '@/stores/app-store-provider';
import { Trans } from '@lingui/macro';
import { Button } from '@mui/material';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Image from 'next/image';
import { isAndroid, isIOS, deviceType, isMacOs } from 'react-device-detect';

const IOS_DOWNLOAD_URL =
  'https://apps.apple.com/us/app/growthday-personal-development/id1543291315';
const ANDROID_DOWNLOAD_URL =
  'https://play.google.com/store/apps/details?id=com.growthday';

export function MobileAppDownload() {
  const appStore = useAppStore();
  const downloadUrl =
    isIOS || isMacOs ? IOS_DOWNLOAD_URL : ANDROID_DOWNLOAD_URL;

  const handleClose = () => {
    analytics.track('Click', {
      element_id: 'continue-browser-button',
      type: 'BUTTON',
      parent_id: 'Onboarding Modal',
      context: {
        is_mac_os: isMacOs,
        is_ios: isIOS,
        is_android: isAndroid,
        device_type: deviceType
      }
    });
    appStore.set.onboardingOpen(false);
  };

  const handleClick = (platform: 'iOS' | 'Android') => {
    analytics.track('Click', {
      element_id: `${platform.toLowerCase()}-store-link`,
      type: 'BUTTON',
      parent_id: 'Onboarding Modal',
      context: {
        platform,
        device_type: deviceType,
        is_mac_os: isMacOs,
        is_ios: isIOS,
        is_android: isAndroid
      }
    });
  };

  const handleDownloadClick = () => {
    analytics.track('Click', {
      element_id: 'download-app-button',
      type: 'BUTTON',
      parent_id: 'Onboarding Modal',
      context: {
        download_url: downloadUrl,
        device_type: deviceType,
        is_mac_os: isMacOs,
        is_ios: isIOS,
        is_android: isAndroid
      }
    });
    handleClose();
  };

  return (
    <Stack direction="column" spacing={3}>
      <div>
        <Typography
          gutterBottom
          textAlign="center"
          variant="h5"
          fontWeight={600}
        >
          <Trans id="onboarding.mobile-app-download.title">
            Level up your experience with the app
          </Trans>
        </Typography>
        <Typography textAlign="center" variant="body2">
          <Trans id="onboarding.mobile-app-download.subtitle">
            The World&apos;s #1 Membership for advanced personal growth and
            success
          </Trans>
        </Typography>
      </div>
      <Stack justifyContent="center">
        {!isAndroid && (
          <Link
            target="_blank"
            sx={{ flex: 1, display: 'block', maxWidth: 240 }}
            href={IOS_DOWNLOAD_URL}
            onClick={() => handleClick('iOS')}
          >
            <AspectRatio ratio={[iosImage.width, iosImage.height]}>
              <Image
                fill
                src={iosImage}
                alt="ios app download"
                placeholder="blur"
              />
            </AspectRatio>
          </Link>
        )}
        {!isIOS && (
          <Link
            target="_blank"
            sx={{ flex: 1, display: 'block', maxWidth: 240 }}
            href={ANDROID_DOWNLOAD_URL}
            onClick={() => handleClick('Android')}
          >
            <AspectRatio ratio={[androidImage.width, androidImage.height]}>
              <Image
                fill
                src={androidImage}
                alt="android app download"
                placeholder="blur"
              />
            </AspectRatio>
          </Link>
        )}
      </Stack>
      <Button
        size="large"
        target="_blank"
        href={downloadUrl}
        onClick={handleDownloadClick}
      >
        <Trans id="onboarding.mobile-app-download.download-button">
          Get the app
        </Trans>
      </Button>
      <Button size="large" variant="outlined" onClick={handleClose}>
        <Trans id="onboarding.mobile-app-download.continue-button">
          Continue in browser
        </Trans>
      </Button>
    </Stack>
  );
}
