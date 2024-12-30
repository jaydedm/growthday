'use client';

import { useAuthStore } from '@/stores/auth-store-provider';
import { AnalyticsProps } from '@/types';
import { yupResolver } from '@hookform/resolvers/yup';
import { useLingui } from '@lingui/react';
import { PaymentMethod as StripePaymentMethod } from '@stripe/stripe-js';
import { useForm, FormContainer } from 'react-hook-form-mui';
import {
  PaymentMethodUpdate,
  PaymentMethodRef,
  CardFormValues,
  paymentMethodValidationSchema
} from './payment-method-update';
import { MouseEvent, useRef } from 'react';
import { Trans } from '@lingui/macro';
import Dialog, { DialogProps } from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import { CloseButton } from '../close-button';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import DialogContent from '@mui/material/DialogContent';
import { PaymentMethod } from '@/api/payments/types';
import LoadingButton from '@mui/lab/LoadingButton';

type PaymentMethodUpdateDialogProps = DialogProps &
  AnalyticsProps & {
    paymentMethod?: PaymentMethod | null;
    skipAddUpdateInBackend?: boolean;
    onComplete?: (stripePaymentMethod: StripePaymentMethod) => void;
  };

const formId = 'payment-method-form-update';

export function PaymentMethodUpdateDialog({
  paymentMethod,
  onComplete,
  skipAddUpdateInBackend,
  analyticsParentId,
  analyticsContext,
  ...props
}: PaymentMethodUpdateDialogProps) {
  const authStore = useAuthStore();
  const { i18n } = useLingui();
  const paymentMethodRef = useRef<PaymentMethodRef>(null);
  const user = authStore.useTracked.user();
  const formContext = useForm<CardFormValues>({
    defaultValues: {
      name: user?.name,
      phoneNumber: user?.phone_number ?? ''
    },
    resolver: yupResolver(paymentMethodValidationSchema(i18n))
  });

  const handleClose = (event: MouseEvent<HTMLButtonElement> | {}) => {
    props.onClose?.(event, 'backdropClick');
  };

  const handleSuccess = async () => {
    const paymentMethod = await paymentMethodRef.current?.submit(
      skipAddUpdateInBackend
    );
    if (paymentMethod) {
      onComplete?.(paymentMethod);
      handleClose({});
    }
  };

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
            analyticsParentId={analyticsParentId}
            analyticsContext={analyticsContext}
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
