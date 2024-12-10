'use client';

import { useGetCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import { authStore } from '@/stores/auth-store';
import { yupResolver } from '@hookform/resolvers/yup';
import { useLingui } from '@lingui/react';
import { useForm, FormContainer } from 'react-hook-form-mui';
import {
  PaymentMethodUpdate,
  PaymentMethodRef,
  CardFormValues,
  paymentMethodValidationSchema
} from './payment-method-update';
import { MouseEvent, useEffect, useRef } from 'react';
import { Trans } from '@lingui/macro';
import Dialog, { DialogProps } from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import { CloseButton } from '../close-button';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import DialogContent from '@mui/material/DialogContent';
import { PaymentMethod } from '@/api/payments/types';
import LoadingButton from '@mui/lab/LoadingButton';

type PaymentMethodUpdateDialogProps = DialogProps & {
  paymentMethod?: PaymentMethod | null;
  onComplete?: () => void;
};

const formId = 'payment-method-form-update';

export function PaymentMethodUpdateDialog({
  paymentMethod,
  onComplete,
  ...props
}: PaymentMethodUpdateDialogProps) {
  const { i18n } = useLingui();
  const paymentMethodRef = useRef<PaymentMethodRef>(null);
  const user = authStore.useTracked.user();
  const formContext = useForm<CardFormValues>({
    defaultValues: {
      name: '',
      phoneNumber: user?.phone_number ?? ''
    },
    resolver: yupResolver(paymentMethodValidationSchema(i18n))
  });
  const { data: profile } = useGetCurrentUserProfile();

  const handleClose = (event: MouseEvent<HTMLButtonElement> | {}) => {
    props.onClose?.(event, 'backdropClick');
  };

  const handleSuccess = async () => {
    const paymentMethod = await paymentMethodRef.current?.submit();
    if (paymentMethod) {
      onComplete?.();
      handleClose({});
    }
  };

  useEffect(() => {
    if (profile?.displayName) {
      formContext.setValue('name', profile.displayName);
    }
  }, [formContext, profile?.displayName]);

  return (
    <Dialog maxWidth="xs" fullWidth {...props}>
      <DialogTitle>
        {paymentMethod ? (
          <Trans id="paymentMethod.updateTitle">Update Payment Method</Trans>
        ) : (
          <Trans id="paymentMethod.addTitle">Add Payment Method</Trans>
        )}
        <CloseButton
          sx={{ position: 'absolute', top: 8, right: 8 }}
          onClick={handleClose}
        />
      </DialogTitle>
      <DialogContent>
        <FormContainer
          FormProps={{ id: formId }}
          formContext={formContext}
          handleSubmit={(event) => {
            // This prevents the event from bubbling up
            event.stopPropagation();
            event.preventDefault();
            formContext.handleSubmit(handleSuccess)(event);
          }}
        >
          <PaymentMethodUpdate
            paymentMethodRef={paymentMethodRef}
            existingPaymentMethod={paymentMethod}
          />
        </FormContainer>
      </DialogContent>
      <DialogActions>
        <Button variant="text" size="small" onClick={handleClose}>
          <Trans id="paymentMethod.cancelButton">Cancel</Trans>
        </Button>
        <LoadingButton
          loading={formContext.formState.isSubmitting}
          form={formId}
          type="submit"
        >
          {paymentMethod ? (
            <Trans id="paymentMethod.updateButton">Update</Trans>
          ) : (
            <Trans id="paymentMethod.saveButton">Save</Trans>
          )}
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
}
