'use client';
import { UserProfileProps } from '@/app/[lang]/(shell)/profile/components/user-profile/user-profile-card';
import { Box, Typography } from '@mui/material';
import { useLingui } from '@lingui/react';
import {
  FormContainer,
  FormContainerProps,
  TextFieldElement,
  useForm
} from 'react-hook-form-mui';
import * as yup from 'yup';
import { useEffect, useMemo } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useDebounceCallback } from 'usehooks-ts';
import useStableCallback from '@/hooks/use-stable-callback';
import { useUpdateUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/update';
import { snackbarStore } from '@/stores/snackbar-store';

type UserProfileBioEditProps = {
  bio?: string | null | undefined;
};

type UserProfileBioDefaultValues = Pick<UserProfileBioEditProps, 'bio'>;

// Maximum length for user bio
const USER_PROFILE_BIO_MAXLENGTH = 500;

/**
 * Component for editing user profile bio.
 * @param bio - The current bio text of the user.
 */
function UserProfileBioEdit({ bio }: UserProfileBioEditProps) {
  const lingui = useLingui();

  const defaultValues: UserProfileBioEditProps = {
    bio: bio ?? ''
  };

  // Create a memoized resolver for form validation
  const resolver = useMemo(() => {
    const validations: yup.ObjectSchema<UserProfileBioDefaultValues> =
      yup.object({
        bio: yup
          .string()
          .nullable()
          .optional()
          .max(
            USER_PROFILE_BIO_MAXLENGTH,
            lingui.i18n.t({
              id: `validations.max-length`,
              message: `Should be less than {maxLength} characters`,
              values: { maxLength: USER_PROFILE_BIO_MAXLENGTH }
            })
          )
      });

    return yupResolver(validations);
  }, [lingui.i18n]);

  const formContext = useForm({
    defaultValues,
    resolver,
    mode: 'all'
  });

  const { mutate: updateBio, error: updateBioError } = useUpdateUserProfile();

  // Display error message if bio update fails
  useEffect(() => {
    if (updateBioError) {
      snackbarStore.set.create(
        'error',
        lingui.i18n.t({
          id: `user-profile.bio-update-error`,
          message: 'There was an issue updating your bio. Please try again!'
        })
      );
    }
  }, [lingui.i18n, updateBioError]);

  // Handler for form submission
  const onSubmit: FormContainerProps<UserProfileBioDefaultValues>['onSuccess'] =
    useStableCallback((values) => {
      snackbarStore.set.close();
      updateBio({ bio: values.bio });
    });

  // Debounce the form submission to avoid frequent API calls
  const onSubmitDebounced = useDebounceCallback(onSubmit, 500);

  // Automatically submit the form when values change
  useEffect(() => {
    const { unsubscribe } = formContext.watch(() => {
      formContext.handleSubmit(onSubmitDebounced)();
    });
    return unsubscribe;
  }, [formContext, onSubmitDebounced]);

  return (
    <FormContainer formContext={formContext}>
      <TextFieldElement
        name={'bio'}
        multiline
        rows={3}
        fullWidth
        aria-label={lingui.i18n.t({
          id: `user-profile.bio-label`,
          message: 'Bio'
        })}
        placeholder={lingui.i18n.t({
          id: `user-profile.bio-placeholder`,
          message: 'Write a public intro about yourself'
        })}
        sx={{
          p: 0
        }}
      />
    </FormContainer>
  );
}

export type UserProfileBioProps = Pick<UserProfileProps, 'profile' | 'isOwner'>;

/**
 * Component to display or edit user profile bio based on ownership.
 * @param profile - user profile
 * @param isOwner - allow bio to be edited if the user is owner of profile
 */
export function UserProfileBio({ profile, isOwner }: UserProfileBioProps) {
  const bio = profile.bio;

  if (isOwner) {
    return (
      <Box mb={2}>
        <UserProfileBioEdit bio={bio} />
      </Box>
    );
  }

  return (
    <Typography variant="body1" sx={{ mb: 2, whiteSpace: 'pre-line' }}>
      {profile.bio}
    </Typography>
  );
}
