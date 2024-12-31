import { useGetStripePrice } from '@/api/payments/client';
import { StripePrice } from '@/entitlements/components/stripe-price';
import { Trans } from '@lingui/macro';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogProps,
  DialogTitle,
  Divider,
  Typography,
  Skeleton
} from '@mui/material';
import useStableCallback from '@/hooks/use-stable-callback';
import { useStreamGiftSubscriptionOfferings } from '../api/read-client';
import { GiftSubscriptionFormValues } from './gift-subscription-form';
import { Control, useWatch } from 'react-hook-form-mui';
import { Suspense, useMemo, useRef } from 'react';
import { InlinePaymentMethod } from '@/components/payment-method/inline-payment-method';
import { PaymentMethodRef } from '@/components/payment-method/payment-method-update';
import { useAuthStore } from '@/stores/auth-store-provider';
import LoadingButton from '@mui/lab/LoadingButton';
import { useBoolean } from 'usehooks-ts';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';

function OrderSummarySkeleton() {
  return (
    <Box mt={2}>
      <Box
        display={'flex'}
        alignItems={'center'}
        justifyContent={'space-between'}
        my={1}
      >
        <Skeleton variant="text" width={100} height={24} />
        <Skeleton variant="text" width={150} height={20} />
      </Box>
      <Divider />
      <Box
        my={1}
        display={'flex'}
        alignItems={'center'}
        justifyContent={'space-between'}
      >
        <Skeleton variant="text" width={100} height={24} />
        <Skeleton variant="text" width={120} height={24} />
      </Box>
    </Box>
  );
}

type OrderSummaryProps = Pick<GiftSubscriptionCheckoutDialog, 'control'>;

function OrderSummary({ control }: OrderSummaryProps) {
  const { data: offering } = useStreamGiftSubscriptionOfferings();

  const recipients = useWatch({
    control,
    name: 'recipients'
  });
  const membersCount = recipients?.length;

  const stripePriceId = useWatch({
    control,
    name: 'stripePriceId'
  });

  const { data: stripePriceIdData, isLoading: stripePriceIdDataLoading } =
    useGetStripePrice(stripePriceId);

  const selectedProduct = useMemo(
    () =>
      offering?.products.find(
        ({ product }) => product.priceId === stripePriceId
      ),
    [offering?.products, stripePriceId]
  );

  const productName = selectedProduct?.product.name;

  return (
    <Box mt={2}>
      <Box
        display={'flex'}
        alignItems={'center'}
        justifyContent={'space-between'}
        my={1}
      >
        <Typography variant="subtitle1" gutterBottom>
          <Trans id="settings.gift-subscription.confirm.items">Items</Trans>
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          <Trans id="settings.gift-subscription.confirm.subscription-quantity">
            {membersCount}x {productName}
          </Trans>
        </Typography>
      </Box>
      <Divider />
      <Box
        my={1}
        display={'flex'}
        alignItems={'center'}
        justifyContent={'space-between'}
      >
        <Typography variant="subtitle1">
          <Trans id="settings.gift-subscription.confirm.order-total">
            Order Total
          </Trans>
        </Typography>
        <Typography variant="subtitle1" fontWeight="bold">
          <StripePrice
            quantity={membersCount}
            stripePrice={stripePriceIdData}
            isLoading={stripePriceIdDataLoading}
          />
        </Typography>
      </Box>
    </Box>
  );
}

export type GiftSubscriptionCheckoutDialog = DialogProps & {
  control: Control<GiftSubscriptionFormValues>;
  onConfirm?(paymentMethodId: string): void;
};

export function GiftSubscriptionCheckoutDialog({
  control,
  onConfirm,
  ...props
}: GiftSubscriptionCheckoutDialog) {
  const authStore = useAuthStore();
  const close = useStableCallback(() => props.onClose?.({}, 'backdropClick'));

  const user = authStore.useTracked.user();
  const lingui = useLingui();

  const {
    value: loading,
    setTrue: startLoading,
    setFalse: endLoading
  } = useBoolean();
  const confirm = useStableCallback(async () => {
    startLoading();
    let paymentMethodId = '';
    try {
      if (paymentMethodRef.current) {
        const isValid = paymentMethodRef.current.validate();
        if (isValid) {
          const stripePaymentMethodId = await paymentMethodRef.current.submit();
          if (stripePaymentMethodId) {
            paymentMethodId = stripePaymentMethodId;
          } else {
            throw new Error('PAYMENT_METHOD_ERROR');
          }
        }
      }
    } catch {
      snackbarStore.set.create(
        'error',
        lingui.i18n.t('error.something-went-wrong')
      );
    } finally {
      endLoading();
      onConfirm?.(paymentMethodId);
    }
  });

  const paymentMethodRef = useRef<PaymentMethodRef>(null);

  return (
    <Dialog fullWidth maxWidth="sm" {...props}>
      <DialogTitle>
        <Trans id="settings.gift-subscription.confirm.title">
          Enter your card details
        </Trans>
      </DialogTitle>
      <DialogContent>
        <Typography mb={2}>
          <Trans id="settings.gift-subscription.confirm.subtitle">
            Complete Payment, and send your gift!
          </Trans>
        </Typography>
        <InlinePaymentMethod
          paymentMethodRef={paymentMethodRef}
          analyticsParentId="Gift Subscriptions Page"
        />
        <Suspense fallback={<OrderSummarySkeleton />}>
          <OrderSummary control={control} />
        </Suspense>
      </DialogContent>
      <DialogActions>
        <Button variant="text" onClick={close}>
          <Trans id="settings.gift-subscription.confirm.cancel">Cancel</Trans>
        </Button>
        <LoadingButton loading={loading} onClick={confirm}>
          <Trans id="settings.gift-subscription.confirm.submit">Confirm</Trans>
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
}
