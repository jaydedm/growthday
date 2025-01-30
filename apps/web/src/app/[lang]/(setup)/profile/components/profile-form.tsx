'use client';

import { useEffect } from 'react';
import { useBoolean } from 'usehooks-ts';
import { CompleteProfileInput, useCompleteProfile } from '../api/complete';
import { getAuthErrorMessage } from '@/app/[lang]/(auth)/utils/auth-error';
import { PhoneNumberElement } from '@/components/forms/phone-number-element';
import { useAuthStore } from '@/stores/auth-store-provider';
import { snackbarStore } from '@/stores/snackbar-store';
import { PASSWORD_REGEX } from '@/utils/regex';
import { yupResolver } from '@hookform/resolvers/yup';
import { I18n } from '@lingui/core';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';
import {
  FormContainer,
  PasswordElement,
  TextFieldElement,
  useForm
} from 'react-hook-form-mui';
import Stack from '@mui/material/Stack';
import * as yup from 'yup';
import { getCallbackRedirectUrl } from '@/utils/redirect';

function validationSchemaResolver(i18n: I18n, hasSocialIdentity: boolean) {
  // @ts-ignore
  const schema: yup.ObjectSchema<CompleteProfileInput> = yup.object().shape({
    given_name: yup.string().required(i18n.t('validations.required')),
    family_name: yup.string().required(i18n.t('validations.required')),
    password: yup.string().when('given_name', {
      is: () => hasSocialIdentity,
      then: (schema) => schema.notRequired().nullable(),
      otherwise: (schema) =>
        schema
          .required(i18n.t('validations.required'))
          .matches(PASSWORD_REGEX, i18n.t('validations.invalid-password'))
    }),
    phone_number: yup
      .string()
      .required(i18n.t('validations.required'))
      .phone(i18n.t('validations.invalid-phone-number'))
  });
  return yupResolver(schema);
}

export function ProfileForm() {
  const authStore = useAuthStore();
  const user = authStore.get.user();
  const { i18n } = useLingui();
  const hasSocialIdentity = !!user?.identities?.length;

  const {
    value: isLoading,
    setTrue: startLoading,
    setFalse: endLoading
  } = useBoolean();
  const formContext = useForm<CompleteProfileInput>({
    defaultValues: {
      given_name: user?.given_name ?? '',
      family_name: user?.family_name ?? '',
      phone_number: user?.phone_number ?? '',
      password: ''
    },
    resolver: validationSchemaResolver(i18n, hasSocialIdentity)
  });
  const { mutateAsync: completeProfile } = useCompleteProfile();

  useEffect(() => {
    analytics.track('Element Visible', {
      element_id: 'complete-profile-form',
      type: 'FORM',
      parent_id: 'Complete Profile Page',
      context: {
        has_prefilled_data: !!(
          user?.given_name ||
          user?.family_name ||
          user?.phone_number
        )
      }
    });
  }, [user]);

  const handleSubmit = async (data: CompleteProfileInput) => {
    startLoading();
    try {
      analytics.track('Click', {
        element_id: 'complete-profile-button',
        type: 'BUTTON',
        parent_id: 'Complete Profile Page'
      });
      snackbarStore.set.close();
      if (hasSocialIdentity) {
        delete data['password'];
      }
      await completeProfile(data);
      analytics.track('Profile Completed', {
        element_id: 'complete-profile',
        type: 'FORM',
        parent_id: 'Complete Profile Page'
      });

      // Multiple redirects/router refresh flow before profile complete
      // Causes routing errors
      const redirectUrl = getCallbackRedirectUrl();
      window.location.href = redirectUrl.toString();
    } catch (error: any) {
      const message = getAuthErrorMessage({
        error,
        i18n,
        defaultMessage: i18n.t('auth-errors.profile-complete-error')
      });
      snackbarStore.set.create('error', message);
      endLoading();
    }
  };

  return (
    <FormContainer formContext={formContext} onSuccess={handleSubmit}>
      <Stack direction="column" spacing={3} p={3}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
          <TextFieldElement
            id="first-name-input"
            data-testid="first-name-input"
            name="given_name"
            autoComplete="given-name"
            label={
              <Trans id="profile-complete-form.first-name-label">
                First Name
              </Trans>
            }
            placeholder={i18n.t({
              id: 'profile-complete-form.first-name-placeholder',
              message: 'Enter First Name'
            })}
            margin="none"
            aria-label={i18n.t({
              id: 'profile-complete-form.first-name-placeholder',
              message: 'Enter First Name'
            })}
            required
            onClick={() => {
              analytics.track('Click', {
                element_id: 'first-name-input',
                type: 'TEXT',
                parent_id: 'Complete Profile Page'
              });
            }}
            sx={{
              flex: 1
            }}
          />

          <TextFieldElement
            id="last-name-input"
            data-testid="last-name-input"
            name="family_name"
            autoComplete="family-name"
            label={
              <Trans id="profile-complete-form.last-name-label">
                Last Name
              </Trans>
            }
            placeholder={i18n.t({
              id: 'profile-complete-form.last-name-placeholder',
              message: 'Enter Last Name'
            })}
            margin="none"
            aria-label={i18n.t({
              id: 'profile-complete-form.last-name-placeholder',
              message: 'Enter Last Name'
            })}
            required
            onClick={() => {
              analytics.track('Click', {
                element_id: 'last-name-input',
                type: 'TEXT',
                parent_id: 'Complete Profile Page'
              });
            }}
            sx={{
              flex: 1
            }}
          />
        </Stack>

        {!hasSocialIdentity && (
          <PasswordElement
            id="password-input"
            data-testid="password-input"
            name="password"
            type="password"
            autoComplete="new-password"
            label={
              <Trans id="profile-complete-form.password-label">Password</Trans>
            }
            placeholder={i18n.t({
              id: 'profile-complete-form.password-placeholder',
              message: 'Enter Password'
            })}
            margin="none"
            aria-label={i18n.t({
              id: 'profile-complete-form.password-placeholder',
              message: 'Enter Password'
            })}
            required
            onClick={() => {
              analytics.track('Click', {
                element_id: 'password-input',
                type: 'TEXT',
                parent_id: 'Complete Profile Page'
              });
            }}
          />
        )}

        <PhoneNumberElement
          id="phone-number-input"
          data-testid="phone-number-input"
          name="phone_number"
          label={
            <Trans id="profile-complete-form.phone-number-label">
              Phone Number
            </Trans>
          }
          placeholder={i18n.t({
            id: 'profile-complete-form.phone-number-placeholder',
            message: 'Enter Phone Number'
          })}
          margin="none"
          aria-label={i18n.t({
            id: 'profile-complete-form.phone-number-placeholder',
            message: 'Enter Phone Number'
          })}
          required
          onClick={() => {
            analytics.track('Click', {
              element_id: 'phone-number-input',
              type: 'TEXT',
              parent_id: 'Complete Profile Page'
            });
          }}
        />
        <LoadingButton
          loading={isLoading}
          type="submit"
          id="complete-profile-button"
          data-testid="complete-profile-button"
          size="large"
          fullWidth
        >
          <Trans id="profile-complete-form.complete-profile-cta">
            Yes! Enter GrowthDay!
          </Trans>
        </LoadingButton>
      </Stack>
    </FormContainer>
  );
}
