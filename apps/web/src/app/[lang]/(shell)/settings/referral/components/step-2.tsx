'use client';
import { CustomizeLinkModal } from './customize-link-modal';
import { GROWTHDAY_REFERRAL_URL } from '../constants';
import Link from '@mui/material/Link';
import {
  bindDialog,
  bindTrigger,
  usePopupState
} from 'material-ui-popup-state/hooks';
import { useCopyToClipboard } from 'usehooks-ts';
import { useGetReferralProfile } from '../api/get';
import { snackbarStore } from '@/stores/snackbar-store';
import { Trans } from '@lingui/macro';
import { MouseEvent } from 'react';
import { useLingui } from '@lingui/react';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export function ReferralStep2() {
  const { i18n } = useLingui();
  const [, copyToClipboard] = useCopyToClipboard();
  const dialogState = usePopupState({
    variant: 'dialog'
  });

  const { data: referralProfile } = useGetReferralProfile();
  const referralLink = `${GROWTHDAY_REFERRAL_URL}${referralProfile?.referralCode}`;

  const handleCopy = (
    event: MouseEvent<HTMLInputElement | HTMLButtonElement | HTMLDivElement>
  ) => {
    const input = event.target as HTMLInputElement;
    if (input.tagName === 'INPUT') {
      input.select();
    }
    void copyToClipboard(referralLink);
    snackbarStore.set.create(
      'info',
      i18n.t({
        id: 'referral.step2.link-copied',
        message: 'Link copied to your clipboard!'
      }),
      {
        preventDuplicate: true
      }
    );
  };

  return (
    <>
      {referralProfile && dialogState.isOpen && (
        <CustomizeLinkModal
          {...bindDialog(dialogState)}
          referralCode={referralProfile.referralCode}
        />
      )}
      <Stack spacing={2} direction="column">
        <Typography color="secondary.main" variant="body2" fontWeight="bold">
          <Trans id="referral.step2.title">Step 2</Trans>
        </Typography>
        <Card>
          <CardContent sx={{ textAlign: 'center' }}>
            <Typography mb={3} variant="h6" fontWeight="light">
              <Trans id="referral.step2.contentTitle">
                Copy your custom referral link
              </Trans>
            </Typography>

            <Stack
              mb={2}
              alignItems="stretch"
              justifyContent="center"
              direction={{ xs: 'column', md: 'row' }}
            >
              <TextField
                InputProps={{
                  readOnly: true
                }}
                onClick={handleCopy}
                value={referralLink}
                sx={{ width: { xs: '100%', md: 400 }, maxWidth: '100%' }}
              />
              <Button
                onClick={handleCopy}
                color="secondary"
                sx={{ fontWeight: 600, borderRadius: 1 }}
                size="large"
              >
                <Trans id="referral.step2.copy">Copy</Trans>
              </Button>
            </Stack>
            <Typography mb={2} variant="body2">
              <Trans id="referral.step2.contentDescription">
                This link allows us to track and credit you with people you have
                referred.
              </Trans>
            </Typography>
            <Link {...bindTrigger(dialogState)} variant="body2">
              <Trans id="referral.step2.customizeLink">Customize Link</Trans>
            </Link>
          </CardContent>
        </Card>
      </Stack>
    </>
  );
}
