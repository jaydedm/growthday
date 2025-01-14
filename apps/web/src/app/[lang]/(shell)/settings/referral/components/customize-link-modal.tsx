import { REFERRAL_CODE_REGEX } from '@/utils/regex';
import { yupResolver } from '@hookform/resolvers/yup';
import { I18n } from '@lingui/core';
import * as yup from 'yup';
import { useUpdateReferralProfile } from '../api/update';
import { snackbarStore } from '@/stores/snackbar-store';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';
import Button from '@mui/material/Button';
import Dialog, { DialogProps } from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import { useForm, FormContainer, TextFieldElement } from 'react-hook-form-mui';

type FormValues = { referralCode: string };

export type CustomizeLinkModalProps = DialogProps & FormValues;

function validationSchemaResolver(i18n: I18n) {
  const schema: yup.ObjectSchema<FormValues> = yup.object().shape({
    referralCode: yup
      .string()
      .required(i18n.t('validations.required'))
      .matches(REFERRAL_CODE_REGEX, i18n.t('validations.referral-code'))
      .max(20, i18n.t('validations.max-length', { maxLength: 20 }))
  });
  return yupResolver(schema);
}

export function CustomizeLinkModal({
  referralCode,
  ...props
}: CustomizeLinkModalProps) {
  const { i18n } = useLingui();
  const formContext = useForm<FormValues>({
    defaultValues: { referralCode },
    resolver: validationSchemaResolver(i18n)
  });
  const { mutateAsync: updateReferralProfile, isPending } =
    useUpdateReferralProfile();

  const handleSuccess = async (values: FormValues) => {
    if (!isPending) {
      try {
        await updateReferralProfile(values);

        snackbarStore.set.create(
          'success',
          <Trans id="referral.customizeLink.successMessage">
            Referral code updated successfully!
          </Trans>
        );
        props.onClose?.({}, 'backdropClick');
      } catch (error) {
        snackbarStore.set.create(
          'error',
          <Trans id="referral.customizeLink.errorMessage">
            Something went wrong. Please try again!
          </Trans>
        );
      }
    }
  };

  return (
    <Dialog maxWidth="xs" fullWidth {...props}>
      <FormContainer onSuccess={handleSuccess} formContext={formContext}>
        <DialogTitle>
          <Trans id="referral.customizeLink.title">
            Customize your referral link
          </Trans>
        </DialogTitle>
        <DialogContent>
          <TextFieldElement
            name="referralCode"
            sx={{ width: '100%', my: 1 }}
            placeholder={i18n.t({
              id: 'referral.customizeLink.referralCodePlaceholder',
              message: 'Referral Code'
            })}
          />
        </DialogContent>
        <DialogActions>
          <Button
            variant="text"
            size="small"
            onClick={(event) => props.onClose?.(event, 'backdropClick')}
          >
            <Trans id="referral.customizeLink.cancel">Cancel</Trans>
          </Button>
          <LoadingButton
            disabled={!formContext.formState.isDirty}
            type="submit"
            loading={isPending}
          >
            <Trans id="referral.customizeLink.save">Save</Trans>
          </LoadingButton>
        </DialogActions>
      </FormContainer>
    </Dialog>
  );
}
