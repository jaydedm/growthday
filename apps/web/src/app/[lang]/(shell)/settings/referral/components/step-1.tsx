'use client';

import { snackbarStore } from '@/stores/snackbar-store';
import { EMAIL_REGEX } from '@/utils/regex';
import { yupResolver } from '@hookform/resolvers/yup';
import { I18n } from '@lingui/core';
import { useEffect } from 'react';
import { useForm, FormContainer, TextFieldElement } from 'react-hook-form-mui';
import * as yup from 'yup';
import { useJoinReferralProgram } from '../api/join';
import { useUpdateReferralProfile } from '../api/update';
import { useGetReferralProfile } from '../api/get';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

type FormValues = {
  paypalEmail: string;
};

function validationSchemaResolver(i18n: I18n) {
  const schema: yup.ObjectSchema<FormValues> = yup.object().shape({
    paypalEmail: yup
      .string()
      .matches(EMAIL_REGEX, i18n.t('validations.invalid-email'))
      .required(i18n.t('validations.required'))
  });
  return yupResolver(schema);
}

export function ReferralStep1() {
  const { i18n } = useLingui();
  const { data: referralProfile } = useGetReferralProfile();

  const formContext = useForm<FormValues>({
    defaultValues: { paypalEmail: referralProfile?.paypalEmail ?? '' },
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

  const isPending = joinReferralProgramLoading || updateReferralProfileLoading;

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

  useEffect(() => {
    if (referralProfile) {
      formContext.setValue('paypalEmail', referralProfile.paypalEmail ?? '');
    }
  }, [formContext, referralProfile]);

  return (
    <Stack spacing={2} direction="column">
      <Typography color="secondary.main" variant="body2" fontWeight="bold">
        <Trans id="referral.step1.title">Step 1</Trans>
      </Typography>
      <Card>
        <CardContent sx={{ textAlign: 'center' }}>
          <Typography mb={3} variant="h6" fontWeight="light">
            <Trans id="referral.step1.contentTitle">
              Enter your PayPal email address so we can pay you.
            </Trans>
          </Typography>
          <FormContainer formContext={formContext} onSuccess={handleSuccess}>
            <Stack
              alignItems="stretch"
              justifyContent="center"
              direction={{ xs: 'column', md: 'row' }}
            >
              <TextFieldElement
                name="paypalEmail"
                sx={{ width: { xs: '100%', md: 280 }, maxWidth: '100%' }}
                placeholder={i18n.t({
                  id: 'referral.step1.emailPlaceholder',
                  message: 'email@address.com'
                })}
              />
              <LoadingButton
                disabled={!formContext.formState.isDirty}
                type="submit"
                loading={isPending}
                sx={{ fontWeight: 600, borderRadius: 1 }}
                size="large"
              >
                <Trans id="referral.step1.save">Save</Trans>
              </LoadingButton>
            </Stack>
          </FormContainer>
        </CardContent>
      </Card>
    </Stack>
  );
}
