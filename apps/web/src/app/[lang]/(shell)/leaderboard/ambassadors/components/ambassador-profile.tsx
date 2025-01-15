'use client';

import { getReferralProfileQuery } from '@/api/referrals/get-referrals';
import { useJoinReferralProgram } from '@/app/[lang]/(shell)/settings/referral/api/join';
import { useUpdateReferralProfile } from '@/app/[lang]/(shell)/settings/referral/api/update';
import { GROWTHDAY_REFERRAL_URL } from '@/app/[lang]/(shell)/settings/referral/constants';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useAuthStore } from '@/stores/auth-store-provider';
import { snackbarStore } from '@/stores/snackbar-store';
import { EMAIL_REGEX } from '@/utils/regex';
import { yupResolver } from '@hookform/resolvers/yup';
import { I18n } from '@lingui/core';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import { Button } from '@mui/material';
import { filledInputClasses } from '@mui/material/FilledInput';
import { styled } from '@mui/material/styles';
import Grid from '@mui/material/Unstable_Grid2';
import { useQuery } from '@tanstack/react-query';
import { MouseEvent, useEffect } from 'react';
import { useCopyToClipboard } from 'usehooks-ts';
import * as yup from 'yup';
import { useForm, FormContainer, TextFieldElement } from 'react-hook-form-mui';
import LoadingButton from '@mui/lab/LoadingButton';

export const StyledTextFieldElement = styled(TextFieldElement)(
  ({ theme: { palette, shape } }) => ({
    [`.${filledInputClasses.root}`]: {
      backgroundColor: palette.background.paper,
      borderRadius: shape.borderRadius
    }
  })
);

type FormValues = {
  paypalEmail: string;
  referralLink?: string | null;
};

function validationSchemaResolver(i18n: I18n) {
  const schema: yup.ObjectSchema<FormValues> = yup.object().shape({
    paypalEmail: yup
      .string()
      .matches(EMAIL_REGEX, i18n.t('validations.invalid-email'))
      .required(i18n.t('validations.required')),
    referralLink: yup.string().nullable()
  });
  return yupResolver(schema);
}

export function AmbassadorProfile() {
  const authStore = useAuthStore();
  const { i18n } = useLingui();
  const [, copyToClipboard] = useCopyToClipboard();
  const user = authStore.useTracked.user();
  const owner = user?.id ?? '';
  const graphqlClient = useGraphqlClient();
  const { data: referralProfile, isPending: getProfileLoading } = useQuery(
    getReferralProfileQuery(graphqlClient, owner)
  );

  const formContext = useForm<FormValues>({
    defaultValues: {
      paypalEmail: '',
      referralLink: ''
    },
    resolver: validationSchemaResolver(i18n)
  });

  const {
    mutateAsync: joinReferralProgram,
    isPending: joinReferralProgramLoading
  } = useJoinReferralProgram();

  const {
    mutateAsync: updateReferralProfile,
    isPending: updateReferralProfileLoading
  } = useUpdateReferralProfile();

  const isPending =
    joinReferralProgramLoading ||
    updateReferralProfileLoading ||
    getProfileLoading;

  useEffect(() => {
    if (referralProfile) {
      const referralLink = referralProfile.referralCode
        ? `${GROWTHDAY_REFERRAL_URL}${referralProfile.referralCode}`
        : '';

      formContext.reset({
        referralLink,
        paypalEmail: referralProfile.paypalEmail ?? ''
      });
    }
  }, [referralProfile, formContext]);

  const handleSuccess = async (values: FormValues) => {
    if (!isPending) {
      try {
        if (referralProfile) {
          await updateReferralProfile(values);
        } else {
          await joinReferralProgram(values.paypalEmail);
        }
        snackbarStore.set.create(
          'success',
          <Trans id="referral.step1.successMessage">
            PayPal email updated successfully!
          </Trans>
        );
      } catch (error) {
        snackbarStore.set.create(
          'error',
          <Trans id="referral.step1.errorMessage">
            Something went wrong. Please try again!
          </Trans>
        );
      }
    }
  };

  const handleCopy = (
    event: MouseEvent<HTMLInputElement | HTMLButtonElement | HTMLDivElement>
  ) => {
    const referralLink = formContext.getValues('referralLink');
    if (!referralLink) return;

    const input = event.target as HTMLInputElement;
    if (input.tagName === 'INPUT') {
      input.select();
    }
    void copyToClipboard(referralLink);
    snackbarStore.set.create(
      'info',
      i18n.t({
        id: 'leaderboard.ambassador.link-copied',
        message: 'Link copied to your clipboard!'
      }),
      {
        preventDuplicate: true
      }
    );
  };

  return (
    <Grid xs={12}>
      <FormContainer
        FormProps={{ id: 'paypal-email-update' }}
        formContext={formContext}
        onSuccess={handleSuccess}
      >
        <Grid spacing={2} container>
          {referralProfile && (
            <>
              <Grid xs={12} md={8.5} lg={9.5}>
                <StyledTextFieldElement
                  name="referralLink"
                  onClick={handleCopy}
                  size="small"
                  fullWidth
                  margin="none"
                  variant="filled"
                  disabled={!referralProfile}
                  InputProps={{ disableUnderline: true, readOnly: true }}
                  label={
                    <Trans id="leaderboard.ambassador.ambassadorLinkLabel">
                      Ambassador Link
                    </Trans>
                  }
                />
              </Grid>
              <Grid xs={12} md={3.5} lg={2.5}>
                <Button
                  sx={{ mt: { xs: 0, md: 0.5 } }}
                  size="large"
                  disabled={!referralProfile}
                  onClick={handleCopy}
                >
                  <Trans id="leaderboard.ambassador.copyLink">Copy Link</Trans>
                </Button>
              </Grid>
            </>
          )}
          <Grid xs={12} md={8.5} lg={9.5}>
            <StyledTextFieldElement
              name="paypalEmail"
              size="small"
              fullWidth
              margin="none"
              variant="filled"
              InputProps={{ disableUnderline: true }}
              placeholder={i18n.t({
                id: 'leaderboard.ambassador.paypalEmailPlaceholder',
                message: 'Enter PayPal email address'
              })}
              label={
                <Trans id="leaderboard.ambassador.paypalEmailLabel">
                  PayPal Email
                </Trans>
              }
              type="email"
            />
          </Grid>
          <Grid xs={12} md={3.5} lg={2.5}>
            <LoadingButton
              loading={isPending}
              sx={{ mt: { xs: 0, md: 0.5 } }}
              disabled={!formContext.formState.isDirty}
              type="submit"
              size="large"
            >
              {referralProfile?.paypalEmail ? (
                <Trans id="leaderboard.ambassador.update">Update</Trans>
              ) : (
                <Trans id="leaderboard.ambassador.save">Save</Trans>
              )}
            </LoadingButton>
          </Grid>
        </Grid>
      </FormContainer>
    </Grid>
  );
}
