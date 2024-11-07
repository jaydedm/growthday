import { EMAIL_REGEX } from '@/utils/regex';
import {
  DialogTitle,
  Dialog,
  DialogProps,
  Box,
  DialogContent,
  Button
} from '@mui/material';
import { Trans } from '@lingui/macro';
import {
  FormContainer,
  FormContainerProps,
  TextFieldElement,
  useForm
} from 'react-hook-form-mui';
import { useLingui } from '@lingui/react';
import { useEffect, useMemo, useState } from 'react';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import DialogActions from '@mui/material/DialogActions';
import { useUpdateUserAttributes } from '@/app/[lang]/(shell)/settings/sign-in-and-security/api/user-attributes/update';
import { snackbarStore } from '@/stores/snackbar-store';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogContentText from '@mui/material/DialogContentText';
import Link from '@mui/material/Link';
import { useConfirmUserEmailChange } from '@/app/[lang]/(shell)/settings/sign-in-and-security/api/user-attributes/confirm';
import Typography from '@mui/material/Typography';
import { getConfirmEmailError } from '@/app/[lang]/(shell)/settings/sign-in-and-security/components/login-info-form/utils/get-confirm-email-error';
import useStableCallback from '@/hooks/use-stable-callback';

const emailFormId =
  'settings.sign-in-and-security.login-info.email-change-dialog-form';

const codeFormId = 'settings.sign-in-and-security.login-info.code-dialog-form';

type EmailChangeFormProps = EmailChangeDialogContentProps & {
  onEmailUpdateRequested?(newEmail: string): void;
};

/**
 * Form component for changing user's email.
 * @param closeDialog - Function to close the dialog.
 * @param currentEmail - The current email address of the user.
 * @param onEmailUpdateRequested - Function called when an email update is requested.
 */
function EmailChangeForm({
  closeDialog,
  currentEmail,
  onEmailUpdateRequested
}: EmailChangeFormProps) {
  const lingui = useLingui();

  const onMount = useStableCallback(() => {
    analytics.track('Element Visible', {
      element_id: `email-change-form`,
      parent_id: `/settings/sign-in-and-security`,
      type: 'FORM'
    });
  });

  useEffect(() => {
    onMount();
  }, [onMount]);

  const defaultValues = {
    email: currentEmail ?? ''
  };

  const validationSchema: yup.ObjectSchema<typeof defaultValues> = useMemo(
    () =>
      yup.object({
        email: yup
          .string()
          .required(lingui.i18n.t('validations.required'))
          .matches(EMAIL_REGEX, lingui.i18n.t('validations.invalid-email'))
      }),
    [lingui.i18n]
  );

  const validationResolver = useMemo(
    () => yupResolver(validationSchema),
    [validationSchema]
  );

  const { mutateAsync: updateAttributes } = useUpdateUserAttributes();

  const handleSubmit: FormContainerProps<
    typeof defaultValues
  >['onSuccess'] = async (values) => {
    snackbarStore.set.close();
    analytics.track('Click', {
      element_id: `submit`,
      parent_id: `email-change-form`,
      type: 'BUTTON'
    });
    try {
      // Update attributes
      await updateAttributes({
        userAttributes: {
          email: values.email
        }
      });
      onEmailUpdateRequested?.(values.email);
    } catch {
      analytics.track('Element Visible', {
        element_id: `error`,
        parent_id: `email-change-form`,
        type: 'TEXT'
      });
      snackbarStore.set.create(
        'error',
        lingui.i18n.t('error.something-went-wrong')
      );
    }
  };

  const formContext = useForm({
    defaultValues,
    mode: 'all',
    resolver: validationResolver
  });

  return (
    <>
      <DialogTitle sx={{ m: 0, p: 2 }}>
        <Trans id="settings.sign-in-and-security.login-info.email-dialog-title">
          Enter new email address
        </Trans>
      </DialogTitle>
      <DialogContent>
        <Box mt={0.5}>
          <FormContainer
            FormProps={{
              id: emailFormId
            }}
            onSuccess={handleSubmit}
            formContext={formContext}
          >
            <TextFieldElement
              required
              fullWidth
              name={'email'}
              label={lingui.i18n.t({
                id: `settings.sign-in-and-security.login-info.email-label`,
                message: 'Email'
              })}
            />
          </FormContainer>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button variant={'text'} color={'inherit'} onClick={closeDialog}>
          <Trans
            id={`settings.sign-in-and-security.login-info.email-dialog-cancel`}
          >
            Cancel
          </Trans>
        </Button>
        <LoadingButton
          loading={formContext.formState.isSubmitting}
          type="submit"
          form={emailFormId}
          disabled={!formContext.formState.isDirty}
        >
          <Trans
            id={`settings.sign-in-and-security.login-info.email-dialog-continue`}
          >
            Continue
          </Trans>
        </LoadingButton>
      </DialogActions>
    </>
  );
}

type EmailConfirmFormProps = {
  closeDialog?(): void;
  newEmail: string;
};

/**
 * Form component for confirming the user's new email address via confirmation code
 * @param closeDialog - Function to close the dialog.
 * @param newEmail - The new email address of the user.
 */
function EmailConfirmForm({ closeDialog, newEmail }: EmailConfirmFormProps) {
  const lingui = useLingui();

  const onMount = useStableCallback(() => {
    analytics.track('Element Visible', {
      element_id: `email-confirm-form`,
      parent_id: `email_change_form`,
      type: 'FORM'
    });
  });

  useEffect(() => {
    onMount();
  }, [onMount]);

  const defaultValues = {
    code: ''
  };

  const validationSchema: yup.ObjectSchema<typeof defaultValues> = useMemo(
    () =>
      yup.object({
        code: yup
          .string()
          .required(lingui.i18n.t('validations.required'))
          .matches(
            /^\d+$/,
            lingui.i18n.t('validations.invalid-confirmation-code')
          )
      }),
    [lingui.i18n]
  );

  const validationResolver = useMemo(
    () => yupResolver(validationSchema),
    [validationSchema]
  );

  const { mutateAsync: confirmEmailChange } = useConfirmUserEmailChange();

  const handleSubmit: FormContainerProps<
    typeof defaultValues
  >['onSuccess'] = async (values) => {
    snackbarStore.set.close();
    analytics.track('Click', {
      element_id: `submit`,
      parent_id: `email-confirm-form`,
      type: 'BUTTON'
    });
    try {
      // Update attributes
      await confirmEmailChange({
        newEmail,
        code: values.code
      });
      snackbarStore.set.create(
        'success',
        lingui.i18n.t({
          id: 'settings.sign-in-and-security.login-info.email-change.successMessage',
          message: 'Email updated!'
        })
      );
      closeDialog?.();
    } catch (error) {
      analytics.track('Element Visible', {
        element_id: `error`,
        parent_id: `email-confirm-form`,
        type: 'TEXT'
      });
      snackbarStore.set.create(
        'error',
        getConfirmEmailError(error, lingui.i18n)
      );
    }
  };

  const { mutate: updateAttributes, isPending: codeResendLoading } =
    useUpdateUserAttributes();
  const handleResendCode = async () => {
    if (codeResendLoading) {
      return;
    }
    snackbarStore.set.close();
    // Resend email
    updateAttributes(
      {
        userAttributes: { email: newEmail }
      },
      {
        onSuccess() {
          snackbarStore.set.create(
            'success',
            lingui.i18n.t({
              id: 'settings.sign-in-and-security.login-info.email-change.code-resent',
              message: 'Code sent!'
            })
          );
        },
        onError() {
          snackbarStore.set.create(
            'error',
            lingui.i18n.t('error.something-went-wrong')
          );
        }
      }
    );
  };

  const formContext = useForm({
    defaultValues,
    mode: 'all',
    resolver: validationResolver
  });

  return (
    <>
      <DialogTitle sx={{ m: 0, p: 2 }}>
        <Trans id="settings.sign-in-and-security.login-info.code-dialog-title">
          Enter confirmation code
        </Trans>
      </DialogTitle>
      <DialogContent>
        <DialogContentText>
          <Typography color="text.secondary" variant="body2">
            <Trans id="settings.sign-in-and-security.login-info.code-dialog-content">
              Check {newEmail} for a verification code. It&apos;s also possible
              that the email may arrive in your spam folder. If you still are
              having problems accessing your account please reach out to{' '}
              <Link
                href="mailto:support@growthday.com"
                aria-label={lingui.i18n.t(
                  'forgot-password.aria.contact-support'
                )}
              >
                support@growthday.com.
              </Link>
            </Trans>
          </Typography>
        </DialogContentText>
        <Box mt={2}>
          <FormContainer
            FormProps={{
              id: codeFormId
            }}
            onSuccess={handleSubmit}
            formContext={formContext}
          >
            <TextFieldElement
              required
              fullWidth
              name={'code'}
              label={lingui.i18n.t({
                id: `settings.sign-in-and-security.login-info.code-label`,
                message: 'Confirmation code'
              })}
            />
            <Link
              underline={'always'}
              variant="caption"
              color="text.secondary"
              onClick={handleResendCode}
            >
              <Trans id="settings.sign-in-and-security.login-info.resend-code-link">
                Resend code
              </Trans>
            </Link>
          </FormContainer>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button variant={'text'} color={'inherit'} onClick={closeDialog}>
          <Trans
            id={`settings.sign-in-and-security.login-info.code-dialog-cancel`}
          >
            Cancel
          </Trans>
        </Button>
        <LoadingButton
          loading={formContext.formState.isSubmitting}
          type="submit"
          form={codeFormId}
          disabled={!formContext.formState.isValid}
        >
          <Trans
            id={`settings.sign-in-and-security.login-info.code-dialog-continue`}
          >
            Confirm
          </Trans>
        </LoadingButton>
      </DialogActions>
    </>
  );
}

type EmailChangeDialogContentProps = {
  closeDialog?(): void;
  currentEmail: string;
};

/**
 * Component managing the content of the email change dialog.
 * @param closeDialog - Function to close the dialog.
 * @param currentEmail - The current email address of the user.
 */
function EmailChangeDialogContent({
  currentEmail,
  closeDialog
}: EmailChangeDialogContentProps) {
  const [screen, setScreen] = useState<'email' | 'code'>('email');

  // State variable to store the requested email between screens
  const [newEmail, setNewEmail] = useState(currentEmail);
  const handleEmailUpdateRequested: EmailChangeFormProps['onEmailUpdateRequested'] =
    (email) => {
      setScreen('code');
      setNewEmail(email);
    };

  return (
    <>
      {screen === 'email' ? (
        <EmailChangeForm
          currentEmail={currentEmail}
          closeDialog={closeDialog}
          onEmailUpdateRequested={handleEmailUpdateRequested}
        />
      ) : screen === 'code' ? (
        <EmailConfirmForm newEmail={newEmail} closeDialog={closeDialog} />
      ) : null}
    </>
  );
}

export type EmailChangeDialogProps = DialogProps &
  EmailChangeDialogContentProps;

/**
 * Component rendering the dialog for changing the user's email.
 * @param rest - The props for the MUI Dialog component.
 * @param closeDialog - Function to close the dialog.
 * @param currentEmail - The current email address of the user.
 */
export function EmailChangeDialog({
  currentEmail,
  closeDialog,
  ...rest
}: EmailChangeDialogProps) {
  return (
    <Dialog fullWidth {...rest}>
      <EmailChangeDialogContent
        currentEmail={currentEmail}
        closeDialog={closeDialog}
      />
    </Dialog>
  );
}
