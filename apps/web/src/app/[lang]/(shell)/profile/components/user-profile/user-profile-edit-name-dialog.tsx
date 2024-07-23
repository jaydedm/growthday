import { UserProfileProps } from '@/app/[lang]/(shell)/profile/components/user-profile/user-profile-card';
import Dialog, { DialogProps } from '@mui/material/Dialog';
import {
  FormContainer,
  FormContainerProps,
  TextFieldElement,
  useForm
} from 'react-hook-form-mui';
import { useMemo } from 'react';
import { useLingui } from '@lingui/react';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import LoadingButton from '@mui/lab/LoadingButton';
import Button from '@mui/material/Button';
import { useUpdateUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/update';
import useStableCallback from '@/hooks/use-stable-callback';
import { snackbarStore } from '@/stores/snackbar-store';
import Typography from '@mui/material/Typography';
import { Trans } from '@lingui/macro';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Box from '@mui/material/Box';

type UserProfileEditNameModalContentProps = Pick<
  UserProfileEditNameDialogProps,
  'profile' | 'closeDialog'
>;

type UserProfileEditNameDefaultValues = {
  name: string;
};

const nameEditFormId = 'user-profile.edit-name';

/**
 * Form to update user profile public display name
 * @param profile - user profile
 * @param closeDialog - function to close dialog
 */
export function UserProfileEditNameDialogContent({
  profile,
  closeDialog
}: UserProfileEditNameModalContentProps) {
  const defaultValues = {
    name: profile.displayName ?? ''
  };

  const lingui = useLingui();

  const resolver = useMemo(() => {
    const schema: yup.ObjectSchema<UserProfileEditNameDefaultValues> =
      yup.object({
        name: yup
          .string()
          .required(lingui.i18n.t(`validations.required`))
          .max(
            100,
            lingui.i18n.t({
              id: `validations.max-length`,
              values: {
                maxLength: 100
              }
            })
          )
      });

    return yupResolver(schema);
  }, [lingui.i18n]);

  const formContext = useForm({
    defaultValues,
    resolver,
    mode: 'all'
  });

  const { mutateAsync: updateUserProfile } = useUpdateUserProfile();

  const onSubmit: FormContainerProps<UserProfileEditNameDefaultValues>['onSuccess'] =
    useStableCallback(async (values) => {
      try {
        snackbarStore.set.close();
        await updateUserProfile({
          displayName: values.name
        });
        closeDialog?.();
      } catch {
        snackbarStore.set.create(
          'error',
          lingui.i18n.t(`error.something-went-wrong`)
        );
      }
    });

  return (
    <>
      <DialogTitle>
        <Typography>
          <Trans id={'user-profile.edit-name.title'}>Edit name</Trans>
        </Typography>
      </DialogTitle>
      <DialogContent>
        <Box mt={1}>
          <FormContainer
            FormProps={{ id: nameEditFormId }}
            formContext={formContext}
            onSuccess={onSubmit}
          >
            <TextFieldElement
              fullWidth
              name={'name'}
              label={lingui.i18n.t({
                id: `user-profile.edit-name.name-label`,
                message: 'Full name'
              })}
            />
          </FormContainer>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button color={'inherit'} variant={'text'} onClick={closeDialog}>
          <Trans id={'user-profile.edit-name.cancel'}>Cancel</Trans>
        </Button>
        <LoadingButton
          type={'submit'}
          form={nameEditFormId}
          loading={formContext.formState.isSubmitting}
          disabled={!formContext.formState.isDirty}
        >
          <Trans id={'user-profile.edit-name.submit'}>Submit</Trans>
        </LoadingButton>
      </DialogActions>
    </>
  );
}

export type UserProfileEditNameDialogProps = Pick<UserProfileProps, 'profile'> &
  DialogProps & { closeDialog?(): void };

/**
 * Dialog to update public display name on user profile
 * @param profile - user profile
 * @param open - dialog visibility
 * @param closeDialog - function to close dialog
 * @constructor
 */
export function UserProfileEditNameDialog({
  profile,
  closeDialog,
  ...rest
}: UserProfileEditNameDialogProps) {
  return (
    <Dialog fullWidth {...rest}>
      <UserProfileEditNameDialogContent
        profile={profile}
        closeDialog={closeDialog}
      />
    </Dialog>
  );
}
