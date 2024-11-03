import { CloseButton } from '@/components/close-button';
import { Trans } from '@lingui/macro';
import DialogContent from '@mui/material/DialogContent';
import { SignInForm, SignInFormProps } from './sign-in-form';
import Dialog, { DialogProps } from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';

export type SignInDialogProps = DialogProps & SignInFormProps;

export function SignInDialog({
  ForgotPasswordProps,
  hideSocialSignup,
  skipRedirect,
  afterSubmit,
  defaultValues,
  ...dialogProps
}: SignInDialogProps) {
  return (
    <Dialog fullWidth maxWidth="xs" {...dialogProps}>
      <DialogTitle>
        <Trans id="sign-in.h1">Log into your account</Trans>
      </DialogTitle>

      <CloseButton
        sx={{ position: 'absolute', top: 8, right: 8 }}
        onClick={() => dialogProps.onClose?.({}, 'backdropClick')}
      />

      <DialogContent>
        <SignInForm
          ForgotPasswordProps={ForgotPasswordProps}
          hideSocialSignup={hideSocialSignup}
          skipRedirect={skipRedirect}
          afterSubmit={afterSubmit}
          defaultValues={defaultValues}
        />
      </DialogContent>
    </Dialog>
  );
}
