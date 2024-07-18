'use client';

import { useLingui } from '@lingui/react';
import { darken, lighten, useTheme } from '@mui/material';
import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';
import Image from 'next/image';
import { useGetReferralProfile } from '../api/get';
import { GROWTHDAY_REFERRAL_URL } from '../constants';
import { SocialShareBar } from '@/components/social-share/social-share-bar';
import { Trans } from '@lingui/macro';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import referralShareImage from '@/assets/images/referral-share.webp';

export function ReferralStep3() {
  const { palette } = useTheme();
  const { i18n } = useLingui();
  const { data: referralProfile } = useGetReferralProfile();
  const referralLink = `${GROWTHDAY_REFERRAL_URL}${referralProfile?.referralCode}`;
  return (
    <Stack spacing={2} direction="column">
      <Typography color="secondary.main" variant="body2" fontWeight="bold">
        <Trans id="referral.step3.title">Step 3</Trans>
      </Typography>
      <Card>
        <CardContent>
          <Stack spacing={3} direction="column">
            <Typography textAlign="center" variant="h6" fontWeight="normal">
              <Trans id="referral.step3.contentTitle">
                Promote GrowthDay with Your Custom Referral Link via Email and
                Social Media to Earn 25% Commission
              </Trans>
            </Typography>
            <Typography variant="body2">
              <Trans id="referral.step3.contentDescription">
                Share your story about why you LOVE GrowthDay and why others
                should join. You&apos;ll receive credit for anyone who clicks
                your referral link, signs up and then goes on to a paid
                subscription of GrowthDay, as long as that person did not click
                or sign up through another referrer&apos;s link last. We credit
                the sale on &quote;last click&quote; so the more frequent you
                can promote, the better!
              </Trans>
            </Typography>
            <Box
              borderRadius={2}
              padding={2}
              display="flex"
              alignItems="center"
              justifyContent="center"
              bgcolor={
                palette.mode === 'light'
                  ? lighten(palette.secondary.light, 0.9)
                  : darken(palette.secondary.light, 0.6)
              }
            >
              <Image
                style={{
                  maxWidth: 400,
                  width: '100%',
                  height: 'auto',
                  objectFit: 'contain'
                }}
                src={referralShareImage}
                alt={i18n.t({
                  id: 'referral.step3.shareImageAlt',
                  message: 'Referral share graphic'
                })}
              />
            </Box>
            <SocialShareBar hideCopy url={referralLink} />
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
