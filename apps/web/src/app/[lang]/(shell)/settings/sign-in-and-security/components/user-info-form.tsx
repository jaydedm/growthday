'use client';
import { useGetCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import { UserProfileSelectionSetResponse } from '@/app/[lang]/(shell)/profile/api/user-profile/read/query-options';
import { useUpdateUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/update';
import { ZIPCODE_REGEX } from '@/utils/regex';
import {
  FormContainer,
  FormContainerProps,
  TextFieldElement,
  useForm
} from 'react-hook-form-mui';
import { useLingui } from '@lingui/react';
import { Stack } from '@mui/material';
import * as yup from 'yup';
import { PhoneNumberElement } from '@/components/forms/phone-number-element';
import { TimezoneSelect } from '@/components/forms/timezone-select';
import dayjs from 'dayjs';
import { Trans } from '@lingui/macro';
import LoadingButton from '@mui/lab/LoadingButton';
import { useUpdateUserAttributes } from '@/app/[lang]/(shell)/settings/sign-in-and-security/api/user-attributes/update';
import { yupResolver } from '@hookform/resolvers/yup';
import { safeJsonParse, safeJsonStringify } from '@/utils/safe-json';
import { CountrySelectElement } from '@/components/forms/country-select-element';
import { StateSelectFromCountry } from '@/app/[lang]/(shell)/settings/sign-in-and-security/components/state-select-from-country';
import { snackbarStore } from '@/stores/snackbar-store';
import { authStore } from '@/stores/auth-store';
import { useEffect } from 'react';
import useStableCallback from '@/hooks/use-stable-callback';
import { User, UserInfoAddress } from '@/types';
import { useLocalStorage } from 'usehooks-ts';
import { differentTimezoneDetectStorageKey } from '@/app/[lang]/(shell)/components/different-timezone-detect-dialog';
import '@/components/forms/phone-number-element/validation';

export type UserInfoFormInput = {
  firstName: string;
  lastName: string;
  displayName: string;
  phoneNumber: string;
  timezone: string;
  address: UserInfoAddress;
};

/**
 * Function to generate default values from user
 * @param user - user for the form
 * @param userProfile - user profile for display name
 */
function getDefaultValues(
  user: User | null | undefined,
  userProfile: UserProfileSelectionSetResponse | null | undefined
): UserInfoFormInput {
  const address = safeJsonParse<UserInfoAddress>(
    user?.['address']?.formatted ?? ''
  );
  return {
    firstName: user?.['given_name'] || '',
    lastName: user?.['family_name'] || '',
    displayName: userProfile?.['displayName'] || '',
    phoneNumber: user?.['phone_number'] || '',
    timezone: user?.['zoneinfo'] || dayjs.tz.guess(),
    address: {
      state: address?.state || null,
      country: address?.country || null,
      zipcode: address?.zipcode || null
    }
  };
}
/**
 * Component for displaying and managing user information - name, address, phone number etc.
 */
export function UserInfoForm() {
  const onMount = useStableCallback(() => {
    analytics.track('Element Visible', {
      element_id: `user-info-form`,
      parent_id: `/settings/sign-in-and-security`,
      type: 'FORM'
    });
  });

  useEffect(() => {
    onMount();
  }, [onMount]);

  const user = authStore.useTracked.user();
  const { data: userProfile } = useGetCurrentUserProfile();

  // Form default values
  const defaultValues = getDefaultValues(user, userProfile);

  const { i18n } = useLingui();

  // Validation schema
  const validationSchema: yup.ObjectSchema<UserInfoFormInput> = yup.object({
    firstName: yup.string().defined().required(i18n.t('validations.required')),
    lastName: yup.string().defined().required(i18n.t('validations.required')),
    displayName: yup
      .string()
      .defined()
      .required(i18n.t('validations.required')),
    phoneNumber: yup
      .string()
      .defined()
      .phone(i18n.t('validations.invalid-phone-number'))
      .required(i18n.t('validations.required')),
    timezone: yup.string().defined().required(i18n.t('validations.required')),
    address: yup
      .object({
        country: yup.string().nullable(),
        // State can be empty for countries without states
        state: yup.string().nullable(),
        zipcode: yup
          .string()
          .nullable()
          .matches(ZIPCODE_REGEX, i18n.t('validations.invalid-zipcode'))
      })
      .defined()
  });

  const formContext = useForm({
    defaultValues,
    resolver: yupResolver(validationSchema),
    mode: 'all'
  });

  const {
    mutateAsync: updateAttributes,
    isPending: isPendingUpdateUserAttributes
  } = useUpdateUserAttributes();
  const {
    mutateAsync: updateUserProfile,
    isPending: isPendingUpdateUserProfile
  } = useUpdateUserProfile();
  const isPending = isPendingUpdateUserAttributes || isPendingUpdateUserProfile;

  // Reset the warning visiblity if timezone is changed
  const [, setShowDifferentTimezoneWarning] = useLocalStorage(
    differentTimezoneDetectStorageKey,
    true
  );

  const onSubmit: FormContainerProps<UserInfoFormInput>['onSuccess'] = async (
    values
  ) => {
    analytics.track('Click', {
      element_id: `submit`,
      parent_id: `user-info-form`,
      type: 'BUTTON'
    });
    snackbarStore.set.close();
    try {
      const oldTimezone = user?.zoneinfo;
      const oldDisplayName = userProfile?.displayName;

      await Promise.all([
        // Update attributes
        updateAttributes({
          userAttributes: {
            given_name: values.firstName,
            family_name: values.lastName,
            name: `${values.firstName} ${values.lastName}`,
            phone_number: values.phoneNumber,
            zoneinfo: values.timezone,
            address: safeJsonStringify(values.address)
          }
        }),
        // Update display name if changed
        updateUserProfile({ displayName: values.displayName })
      ]);

      if (values.timezone !== oldTimezone) {
        setShowDifferentTimezoneWarning(true);
      }
      snackbarStore.set.create(
        'success',
        i18n.t('settings.sign-in-and-security.user-info-form.successMessage')
      );
    } catch {
      analytics.track('Element Visible', {
        element_id: `error`,
        parent_id: `user-info-form`,
        type: 'TEXT'
      });
      snackbarStore.set.create('error', i18n.t('error.something-went-wrong'));
    }
  };

  // Whenever the user is updated, change the form values
  const onUserUpdated = useStableCallback((user: User | null | undefined) => {
    formContext.reset(getDefaultValues(user, userProfile));
  });

  useEffect(() => {
    onUserUpdated(user);
  }, [onUserUpdated, user, userProfile]);

  return (
    <FormContainer formContext={formContext} onSuccess={onSubmit}>
      <Stack direction="column" spacing={3}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
          <TextFieldElement
            fullWidth
            name={'firstName'}
            required
            placeholder={i18n.t(
              'settings.sign-in-and-security.user-info-form.firstNamePlaceholder'
            )}
            label={i18n.t(
              'settings.sign-in-and-security.user-info-form.firstNameLabel'
            )}
          />
          <TextFieldElement
            fullWidth
            name={'lastName'}
            required
            placeholder={i18n.t(
              'settings.sign-in-and-security.user-info-form.lastNamePlaceholder'
            )}
            label={i18n.t(
              'settings.sign-in-and-security.user-info-form.lastNameLabel'
            )}
          />
        </Stack>
        <TextFieldElement
          fullWidth
          name={'displayName'}
          required
          placeholder={i18n.t(
            'settings.sign-in-and-security.user-info-form.displayNamePlaceholder'
          )}
          label={i18n.t(
            'settings.sign-in-and-security.user-info-form.displayNameLabel'
          )}
        />
        <PhoneNumberElement
          name={'phoneNumber'}
          required
          placeholder={i18n.t(
            'settings.sign-in-and-security.user-info-form.phoneNumberPlaceholder'
          )}
          label={i18n.t(
            'settings.sign-in-and-security.user-info-form.phoneNumberLabel'
          )}
        />
        <TimezoneSelect
          required
          label={i18n.t(
            'settings.sign-in-and-security.user-info-form.timezoneLabel'
          )}
          name={'timezone'}
        />
        <TextFieldElement
          name={'address.zipcode'}
          placeholder={i18n.t(
            'settings.sign-in-and-security.user-info-form.zipcodePlaceholder'
          )}
          label={i18n.t(
            'settings.sign-in-and-security.user-info-form.zipcodeLabel'
          )}
        />
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
          <CountrySelectElement
            autocompleteProps={{ fullWidth: true }}
            label={i18n.t(
              'settings.sign-in-and-security.user-info-form.countryLabel'
            )}
            name={'address.country'}
          />
          <StateSelectFromCountry
            autocompleteProps={{ fullWidth: true }}
            label={i18n.t(
              'settings.sign-in-and-security.user-info-form.stateLabel'
            )}
            name={'address.state'}
          />
        </Stack>
        <LoadingButton
          disabled={!formContext.formState.isDirty}
          loading={isPending}
          type="submit"
          size="large"
          sx={{
            width: 'fit-content'
          }}
        >
          <Trans id="settings.sign-in-and-security.user-info-form.submitButton">
            Save
          </Trans>
        </LoadingButton>
      </Stack>
    </FormContainer>
  );
}
