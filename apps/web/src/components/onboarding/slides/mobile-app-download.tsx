'use client';

import androidImage from '@/assets/images/android-app-download.webp';
import iosImage from '@/assets/images/ios-app-download.webp';
import { AspectRatio } from '@/components/aspect-ratio';
import { appStore } from '@/stores/app-store';
import { Trans } from '@lingui/macro';
import { Button } from '@mui/material';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Image from 'next/image';
import { isAndroid, isIOS } from 'react-device-detect';

const IOS_DOWNLOAD_URL =
  'https://apps.apple.com/us/app/growthday-personal-development/id1543291315';
const ANDROID_DOWNLOAD_URL =
  'https://play.google.com/store/apps/details?id=com.growthday';

export function MobileAppDownload() {
  const downloadUrl = isAndroid ? ANDROID_DOWNLOAD_URL : IOS_DOWNLOAD_URL;

  const handleClose = () => {
    appStore.set.onboardingOpen(false);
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
      <Button target="_blank" href={downloadUrl} onClick={handleClose}>
        <Trans id="onboarding.mobile-app-download.download-button">
          Get the app
        </Trans>
      </Button>
      <Button variant="outlined" onClick={handleClose}>
        <Trans id="onboarding.mobile-app-download.continue-button">
          Continue in browser
        </Trans>
      </Button>
    </Stack>
  );
}
