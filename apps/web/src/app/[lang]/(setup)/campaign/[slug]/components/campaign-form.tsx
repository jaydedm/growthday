'use client';

import { SocialSignup } from '@/app/[lang]/(auth)/components/social-signup';
import { SignInDialog } from '@/app/[lang]/(auth)/sign-in/components/sign-in-dialog';
import { getAuthErrorMessage } from '@/app/[lang]/(auth)/utils/auth-error';
import { PaymentMethodSkeleton } from '@/components/payment-method/payment-method-skeleton';
import { AnalyticsProps } from '@/types';
import { Collapse, InputLabel } from '@mui/material';
import { bindDialog, usePopupState } from 'material-ui-popup-state/hooks';
import dynamic from 'next/dynamic';
import { campaignStore } from '../store/campaign-store';
// @ts-ignore
import type { AuthError } from '@aws-amplify/auth/src/errors/AuthError';
import { PaymentMethodRef } from '@/components/payment-method/payment-method-update';
import { useRecaptcha } from '@/hooks/use-recaptcha';
import { useCurrentLocale } from '@/i18n';
import { useAuthStore } from '@/stores/auth-store-provider';
import { snackbarStore } from '@/stores/snackbar-store';
import { EMAIL_REGEX } from '@/utils/regex';
import { yupResolver } from '@hookform/resolvers/yup';
import { I18n } from '@lingui/core';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import Box from '@mui/material/Box';
import { useRouter } from '@/hooks/use-router';
import { useEffect, useRef } from 'react';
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

export type CampaignFormInput = {
  email: string;
};

export type CampaignFormProps = AnalyticsProps & {
  formId: string;
  onSubmit?: (
    data: CampaignFormInput
  ) => void | boolean | Promise<boolean | void>;
  afterSubmit?: (stripePaymentMethodId: string) => void | Promise<void>;
  skipPaymentMethod?: boolean;
  hideSocialSignup?: boolean;
  email?: string;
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
  skipPaymentMethod,
  hideSocialSignup,
  onSubmit,
  email,
  analyticsParentId,
  analyticsContext = {}
}: CampaignFormProps) {
  const authStore = useAuthStore();
  const popupState = usePopupState({
    variant: 'dialog'
  });
  const { recaptchaElement, isRecaptchaEnabled, executeRecaptcha } =
    useRecaptcha({ analyticsParentId });
  const locale = useCurrentLocale();
  const { i18n } = useLingui();
  const user = authStore.useTracked.user();
  const router = useRouter();

  const paymentMethodRef = useRef<PaymentMethodRef>(null);
  const form = useForm<CampaignFormInput>({
    defaultValues: { email: email || '' },
    resolver: validationSchemaResolver(i18n)
  });

  useEffect(() => {
    if (user?.email) {
      form.setValue('email', user.email);
    }
  }, [form, user?.email]);

  const handleSubmit = async (data: CampaignFormInput) => {
    const shouldContinue = await onSubmit?.(data);

    if (shouldContinue === false) return;

    // Step 1: Set campaign loading to true
    campaignStore.set.loading(true);
    // Step 2: Validate payment method if card doesn't exist
    if (!skipPaymentMethod && paymentMethodRef.current) {
      const isValid = paymentMethodRef.current.validate(!user);
      if (!isValid) {
        campaignStore.set.loading(false);
        return;
      }
    }

    analytics.track(
      'Click',
      {
        element_id: 'campaign-submit-button',
        type: 'BUTTON',
        parent_id: analyticsParentId,
        campaign_id: analyticsContext.campaign_id,
        email: analyticsContext.email,
        context: {
          ...analyticsContext,
          email: data.email,
          skip_payment_method: skipPaymentMethod,
          is_user_logged_in: !!user
        }
      },
      analyticsContext.campaign_data
    );

    // Step 3: If user is not logged in, create a new account
    if (!user) {
      try {
        const captcha = await executeRecaptcha();
        await authStore.set.signUp(
          {
            email: data.email,
            locale,
            isRecaptchaEnabled,
            captcha,

            analyticsParentId,
            analyticsContext,
            analyticsElementId: 'campaign-submit-button'
          },
          true
        );

        router.refresh();
      } catch (error: AuthError) {
        // Step 4: If account exists, open up sign in form
        const accountExists =
          error.message.includes('UsernameExistsException') ||
          error.message.includes('ACCOUNT_EXISTS_ERROR') ||
          error.message.includes('User already exists');

        if (accountExists) {
          popupState.open();
        }

        const message = getAuthErrorMessage({
          error,
          i18n,
          defaultMessage: i18n.t('auth-errors.signup-error')
        });
        snackbarStore.set.create('error', message);
        campaignStore.set.loading(false);
        return;
      }
    }

    let paymentMethodId: string = '';

    // Step 5: If card doesn't exist, create new payment method
    if (!skipPaymentMethod && paymentMethodRef.current) {
      const isValid = paymentMethodRef.current.validate();
      if (!isValid) {
        campaignStore.set.loading(false);
        return;
      }
      try {
        const newStripePaymentMethodId =
          await paymentMethodRef.current.submit(true);

        if (newStripePaymentMethodId) {
          paymentMethodId = newStripePaymentMethodId;
        } else {
          throw new Error('PAYMENT_METHOD_ERROR');
        }
      } catch (error) {
        campaignStore.set.loading(false);
        throw error;
      }
    }

    // Step 6: Proceed with campaign purchase flow
    await afterSubmit?.(paymentMethodId);
  };

  const handleAfterSignIn = async () => {
    analytics.track(
      'Sign In Success',
      {
        element_id: 'campaign-form',
        type: 'FORM',
        parent_id: analyticsParentId,
        campaign_id: analyticsContext.campaign_id,
        email: analyticsContext.email,
        context: {
          ...analyticsContext,
          email: form.getValues().email
        }
      },
      analyticsContext.campaign_data
    );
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
      {!hideSocialSignup && !user && (
        <SocialSignup
          analyticsContext={analyticsContext}
          analyticsParentId={analyticsParentId}
          direction="column-reverse"
        />
      )}
      <FormContainer
        FormProps={{ id: formId }}
        formContext={form}
        onSuccess={handleSubmit}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: { xs: 1.5, sm: 2 }
          }}
        >
          <TextFieldElement
            id="email-input"
            data-testid="email-input"
            name="email"
            type="email"
            label={<Trans id="campaign-form.email-label">Email address</Trans>}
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
            autoComplete="email"
            onClick={() => {
              analytics.track('Click', {
                element_id: 'email-input',
                type: 'TEXT',
                parent_id: analyticsParentId,
                campaign_id: analyticsContext.campaign_id,
                context: analyticsContext
              });
            }}
            InputProps={{ readOnly: !!user?.email }}
          />
          <Collapse in={!skipPaymentMethod} mountOnEnter>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              <InputLabel required>
                <Trans id="campaign-form.card-label">Card details</Trans>
              </InputLabel>
              <InlinePaymentMethod
                showOnlyCard
                paymentMethodRef={paymentMethodRef}
                analyticsParentId={analyticsParentId}
                analyticsContext={analyticsContext}
              />
            </Box>
          </Collapse>
        </Box>
        {recaptchaElement}
      </FormContainer>
    </>
  );
}
