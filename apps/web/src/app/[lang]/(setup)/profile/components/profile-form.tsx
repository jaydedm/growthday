'use client';

import { getAuthErrorMessage } from '@/app/[lang]/(auth)/utils/auth-error';
import { PhoneNumberElement } from '@/components/forms/phone-number-element';
import { useSnackbarStore } from '@/stores/use-snackbar-store';
import { generateClient } from '@aws-amplify/api';
import { FetchUserAttributesOutput } from '@aws-amplify/auth';
import { yupResolver } from '@hookform/resolvers/yup';
import { I18n } from '@lingui/core';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';
import { useRouter } from 'next/navigation';
import {
  FormContainer,
  PasswordElement,
  TextFieldElement,
  useForm,
} from 'react-hook-form-mui';
import Stack from '@mui/material/Stack';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import * as yup from 'yup';

type ProfileFormInput = {
  name: string;
  password: string;
  phone_number: string;
};

const client = generateClient({ authMode: 'userPool' });

function validationSchemaResolver(i18n: I18n) {
  // @ts-ignore
  const schema: yup.ObjectSchema<ProfileFormInput> = yup.object().shape({
    name: yup.string().required(i18n.t('validations.required')),
    password: yup
      .string()
      .required(i18n.t('validations.required'))
      .matches(
        /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[!@#$%^&*()_+\-=\[\]{}|;:'",.<>\/?]).{8,}$/,
        i18n.t('validations.invalid-password')
      ),
    phone_number: yup
      .string()
      .required(i18n.t('validations.required'))
      .phone(i18n.t('validations.invalid-phone-number')),
  });
  return yupResolver(schema);
}

type ProfileFormProps = {
  userAttributes?: FetchUserAttributesOutput | null;
};

export function ProfileForm({ userAttributes }: ProfileFormProps) {
  const { i18n } = useLingui();
  const router = useRouter();
  const { setIsOpen: setIsOpenSnackbar, create: createSnackbar } =
    useSnackbarStore();
  const formContext = useForm<ProfileFormInput>({
    defaultValues: {
      name: userAttributes?.name ?? '',
      phone_number: userAttributes?.phone_number ?? '',
      password: '',
    },
    resolver: validationSchemaResolver(i18n),
  });

  const handleSubmit = async (data: ProfileFormInput) => {
    try {
      analytics.track('Click', {
        element_id: 'complete-profile-button',
        type: 'BUTTON'
      });
      setIsOpenSnackbar(false);
      await client.graphql({
        query: `
          mutation UpdateCognitoUser($input: UpdateCognitoUserInput!) {
            updateCognitoUser(input: $input)
          }
        `,
        variables: {
          input: {
            phone_number: data.phone_number,
            name: data.name,
            password: data.password,
          },
        },
      });
      router.push('/');
    } catch (error: any) {
      const message = getAuthErrorMessage({
        error,
        i18n,
        defaultMessage: i18n.t('auth-errors.profile-complete-error'),
      });
      createSnackbar('error', message);
    }
  };

  return (
    <Card
      sx={{
        boxShadow: { xs: 0, sm: 2 },
        overflow: 'visible',
      }}
    >
      <CardContent sx={{ padding: { xs: 0, sm: 2, md: 3 } }}>
        <FormContainer formContext={formContext} onSuccess={handleSubmit}>
          <Stack direction="column" spacing={3}>
            <TextFieldElement
              data-testid="name-input"
              id="name-input"
              placeholder={i18n.t('setup.name-placeholder')}
              name="name"
            />
            <PasswordElement
              data-testid="password-input"
              id="password-input"
              placeholder={i18n.t('setup.password-placeholder')}
              name="password"
            />
            <PhoneNumberElement
              data-testid="phone-number-input"
              id="phone-number-input"
              placeholder={i18n.t('setup.phone-number-placeholder')}
              name="phone_number"
            />
            <LoadingButton
              loading={formContext.formState.isSubmitting}
              type="submit"
              id="complete-profile-button"
              data-testid="complete-profile-button"
              size="large"
              fullWidth
            >
              <Trans id="setup.complete-profile-cta">
                Yes! Enter GrowthDay!
              </Trans>
            </LoadingButton>
          </Stack>
        </FormContainer>
      </CardContent>
    </Card>
  );
}
