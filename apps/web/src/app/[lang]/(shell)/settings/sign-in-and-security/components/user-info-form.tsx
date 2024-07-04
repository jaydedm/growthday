import {
  FormContainer,
  FormContainerProps,
  TextFieldElement,
  useForm,
} from 'react-hook-form-mui';
import { FetchUserAttributesOutput } from '@aws-amplify/auth';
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

export type UserInfoFormProps = {
  attributes: FetchUserAttributesOutput | undefined | null;
};

export type UserInfoAddress = {
  state?: string | null | undefined;
  country: string;
  zipcode: string;
};

export type UserInfoFormInput = {
  fullName: string;
  phoneNumber: string;
  timezone: string;
  address: UserInfoAddress;
};

export function UserInfoForm({ attributes }: UserInfoFormProps) {
  // Parse address
  const address = safeJsonParse<UserInfoAddress>(attributes?.['address'] ?? '');

  // Form default values
  const defaultValues: UserInfoFormInput = {
    fullName: attributes?.['name'] ?? '',
    phoneNumber: attributes?.['phone_number'] ?? '',
    timezone: attributes?.['zoneinfo'] ?? dayjs.tz.guess(),
    address: {
      state: address?.state ?? '',
      country: address?.country ?? '',
      zipcode: address?.zipcode ?? '',
    },
  };

  const { i18n } = useLingui();

  // Validation schema
  const validationSchema: yup.ObjectSchema<UserInfoFormInput> = yup.object({
    fullName: yup.string().defined().required(i18n.t('validations.required')),
    phoneNumber: yup
      .string()
      .defined()
      .required(i18n.t('validations.required')),
    timezone: yup.string().defined().required(i18n.t('validations.required')),
    address: yup
      .object({
        country: yup
          .string()
          .defined()
          .required(i18n.t('validations.required')),
        // State can be empty for countries without states
        state: yup.string().nullable(),
        zipcode: yup
          .string()
          .defined()
          .required(i18n.t('validations.required'))
          .matches(/^\d+$/, i18n.t('validations.invalid-zipcode')),
      })
      .defined(),
  });

  const formContext = useForm({
    defaultValues,
    resolver: yupResolver(validationSchema),
  });

  const { mutateAsync: updateAttributes } = useUpdateUserAttributes();

  const onSubmit: FormContainerProps<UserInfoFormInput>['onSuccess'] = async (
    values
  ) => {
    snackbarStore.set.close();
    try {
      // Update attributes
      await updateAttributes({
        userAttributes: {
          name: values.fullName,
          phone_number: values.phoneNumber,
          zoneinfo: values.timezone,
          address: safeJsonStringify(values.address),
        },
      });
      snackbarStore.set.create(
        'success',
        i18n.t('settings.sign-in-and-security.user-info-form.successMessage')
      );
    } catch {
      snackbarStore.set.create('error', i18n.t('error.something-went-wrong'));
    }
  };

  return (
    <FormContainer formContext={formContext} onSuccess={onSubmit}>
      <Stack direction="column" spacing={3}>
        <TextFieldElement
          name={'fullName'}
          placeholder={i18n.t(
            'settings.sign-in-and-security.user-info-form.namePlaceholder'
          )}
          label={i18n.t(
            'settings.sign-in-and-security.user-info-form.nameLabel'
          )}
        />
        <PhoneNumberElement
          name={'phoneNumber'}
          placeholder={i18n.t(
            'settings.sign-in-and-security.user-info-form.phoneNumberPlaceholder'
          )}
          label={i18n.t(
            'settings.sign-in-and-security.user-info-form.phoneNumberLabel'
          )}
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
        <CountrySelectElement
          label={i18n.t(
            'settings.sign-in-and-security.user-info-form.countryLabel'
          )}
          name={'address.country'}
        />
        <StateSelectFromCountry
          label={i18n.t(
            'settings.sign-in-and-security.user-info-form.stateLabel'
          )}
          name={'address.state'}
        />
        <TimezoneSelect
          label={i18n.t(
            'settings.sign-in-and-security.user-info-form.timezoneLabel'
          )}
          name={'timezone'}
        />
        <LoadingButton
          loading={formContext.formState.isSubmitting}
          disabled={
            !formContext.formState.isDirty || !formContext.formState.isValid
          }
          type="submit"
          size="large"
          sx={{
            width: 'fit-content',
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
