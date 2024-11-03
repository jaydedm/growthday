'use client';

import { SocialSignup } from '@/app/[lang]/(auth)/components/social-signup';
import { SignInDialog } from '@/app/[lang]/(auth)/sign-in/components/sign-in-dialog';
import { getAuthErrorMessage } from '@/app/[lang]/(auth)/utils/auth-error';
import { generatePassword } from '@/app/[lang]/(auth)/utils/generate-password';
import { PaymentMethodSkeleton } from '@/components/payment-method/payment-method-skeleton';
import { useUpdatedValue } from '@/hooks/use-updated-value';
import { bindDialog, usePopupState } from 'material-ui-popup-state/hooks';
import dynamic from 'next/dynamic';
import { campaignStore } from '../store/campaign-store';
// @ts-ignore
import type { AuthError } from '@aws-amplify/auth/src/errors/AuthError';
import { useSwiper } from 'swiper/react';
import { PaymentMethodRef } from '@/components/payment-method/payment-method-update';
import { useRecaptcha } from '@/hooks/use-recaptcha';
import { useCurrentLocale } from '@/i18n';
import { authStore } from '@/stores/auth-store';
import { snackbarStore } from '@/stores/snackbar-store';
import { EMAIL_REGEX } from '@/utils/regex';
import { yupResolver } from '@hookform/resolvers/yup';
import { I18n } from '@lingui/core';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import Box from '@mui/material/Box';
import FormLabel from '@mui/material/FormLabel';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef } from 'react';
import { FormContainer, TextFieldElement, useForm } from 'react-hook-form-mui';
import * as yup from 'yup';

const InlinePaymentMethod = dynamic(
  () =>
    import('@/components/payment-method/inline-payment-method').then(
      (mod) => mod.InlinePaymentMethod
    ),
  {
    loading: () => <PaymentMethodSkeleton />
  }
);

export type CampaignFormProps = {
  formId: string;
  afterSubmit?: () => void | Promise<void>;
  skipPaymentMethod?: boolean;
};

type CampaignFormInput = {
  email: string;
};

function validationSchemaResolver(i18n: I18n) {
  const schema: yup.ObjectSchema<CampaignFormInput> = yup.object().shape({
    email: yup
      .string()
      .required(i18n.t('validations.required'))
      .matches(EMAIL_REGEX, i18n.t('validations.invalid-email'))
  });
  return yupResolver(schema);
}

export function CampaignForm({
  formId,
  afterSubmit,
  skipPaymentMethod
}: CampaignFormProps) {
  const popupState = usePopupState({
    variant: 'dialog'
  });
  const { recaptchaElement, isRecaptchaEnabled, executeRecaptcha } =
    useRecaptcha();
  const swiper = useSwiper();
  const locale = useCurrentLocale();
  const { i18n } = useLingui();
  const user = authStore.useTracked.user();
  const userRef = useUpdatedValue(user);
  const router = useRouter();

  const paymentMethodRef = useRef<PaymentMethodRef>(null);
  const form = useForm<CampaignFormInput>({
    defaultValues: { email: '' },
    resolver: validationSchemaResolver(i18n)
  });

  useEffect(() => {
    if (user?.email) {
      form.setValue('email', user.email);
    }
  }, [form, user?.email]);

  const adjustSlideHeight = useCallback(() => {
    setTimeout(() => swiper.updateAutoHeight(300), 100);
  }, [swiper]);

  useEffect(() => {
    adjustSlideHeight();
  }, [adjustSlideHeight, user?.email, popupState.isOpen]);

  const handleSubmit = async (data: CampaignFormInput) => {
    // Step 1: Set campaign loading to true
    campaignStore.set.loading(true);

    // Step 2: Validate payment method if card doesn't exist
    if (!skipPaymentMethod && paymentMethodRef.current) {
      const isValid = paymentMethodRef.current.validate(!userRef.current);
      if (!isValid) {
        campaignStore.set.loading(false);
        return;
      }
    }

    // Step 3: If user is not logged in, create a new account
    if (!userRef.current) {
      try {
        const captcha = await executeRecaptcha();
        await authStore.set.signUp(
          {
            username: data.email,
            password: generatePassword(),
            locale,
            isRecaptchaEnabled,
            captcha
          },
          true
        );
        router.refresh();
      } catch (error: AuthError) {
        // Step 4: If account exists, open up sign in form
        const accountExists =
          error.message.includes('ACCOUNT_EXISTS_ERROR') ||
          error.message.includes('User already exists');
        if (accountExists) {
          snackbarStore.set.create(
            'error',
            i18n.t({
              id: 'campaign-form.account-exists',
              message:
                'Account already exists. Please enter your password to continue.'
            })
          );
          popupState.open();
        } else {
          const message = getAuthErrorMessage({
            error,
            i18n,
            defaultMessage: i18n.t('auth-errors.signup-error')
          });
          snackbarStore.set.create('error', message);
        }

        campaignStore.set.loading(false);
        return;
      }
    }

    // Step 5: If card doesn't exist, create new payment method
    if (
      !skipPaymentMethod &&
      !userRef.current?.['custom:stripe_payment_id'] &&
      paymentMethodRef.current
    ) {
      const isValid = paymentMethodRef.current.validate();
      if (!isValid) {
        campaignStore.set.loading(false);
        return;
      }
      await paymentMethodRef.current.submit();
    }

    // Step 6: Proceed with campaign purchase flow
    await afterSubmit?.();

    // Step 7: Set campaign loading to false
    campaignStore.set.loading(false);
  };

  const handleAfterSignIn = async () => {
    popupState.close();
    router.refresh();
  };

  return (
    <>
      {popupState.isOpen && (
        <SignInDialog
          ForgotPasswordProps={{ target: '_blank' }}
          skipRedirect
          hideSocialSignup
          afterSubmit={handleAfterSignIn}
          defaultValues={{ email: form.getValues().email }}
          {...bindDialog(popupState)}
        />
      )}
      {!user && (
        <SocialSignup
          analyticsParentId="campaign-page"
          direction="column-reverse"
        />
      )}
      <FormContainer
        FormProps={{ id: formId }}
        formContext={form}
        onSuccess={handleSubmit}
        onError={adjustSlideHeight}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 0.5
            }}
          >
            <FormLabel sx={{ fontSize: '0.875rem' }}>
              <Trans id="campaign-form.email-label">Email address</Trans>
            </FormLabel>
            <TextFieldElement
              id="email-input"
              data-testid="email-input"
              name="email"
              type="email"
              placeholder={i18n.t({
                id: 'campaign-form.email-placeholder',
                message: 'Enter email address'
              })}
              margin="none"
              aria-label={i18n.t({
                id: 'campaign-form.email-placeholder',
                message: 'Enter email address'
              })}
              required
              onClick={() => {
                analytics.track('Click', {
                  element_id: 'email-input',
                  type: 'TEXT',
                  parent_id: 'campaign-page'
                });
              }}
              InputProps={{ readOnly: !!user?.email }}
            />
          </Box>
          {!skipPaymentMethod && (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 0.5
              }}
            >
              <FormLabel sx={{ fontSize: '0.875rem' }}>
                <Trans id="campaign-form.card-label">Card details</Trans>
              </FormLabel>
              <InlinePaymentMethod
                showOnlyCard
                paymentMethodRef={paymentMethodRef}
              />
            </Box>
          )}
        </Box>
        {recaptchaElement}
      </FormContainer>
    </>
  );
}
