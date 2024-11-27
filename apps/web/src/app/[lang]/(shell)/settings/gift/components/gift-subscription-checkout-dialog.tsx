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
import { CreditCardInfo } from '../../membership-and-billing/components/credit-card-info';
import useStableCallback from '@/hooks/use-stable-callback';
import { useStreamGiftSubscriptionOfferings } from '../api/read-client';
import { GiftSubscriptionFormValues } from './gift-subscription-form';
import { Control, useWatch } from 'react-hook-form-mui';
import { Suspense, useMemo } from 'react';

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

  const selectedProduct = useMemo(
    () =>
      offering?.products.find(
        ({ product }) => product.stripePriceId === stripePriceId
      ),
    [offering?.products, stripePriceId]
  );

  const productTitle = selectedProduct?.product.readableTitle;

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
            {membersCount}x {productTitle}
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
          <Trans id="settings.gift-subscription.confirm.total-price">
            $0 / year
          </Trans>
        </Typography>
      </Box>
    </Box>
  );
}

export type GiftSubscriptionCheckoutDialog = DialogProps & {
  control: Control<GiftSubscriptionFormValues>;
  onConfirm?(): void;
};

export function GiftSubscriptionCheckoutDialog({
  control,
  onConfirm,
  ...props
}: GiftSubscriptionCheckoutDialog) {
  const close = useStableCallback(() => props.onClose?.({}, 'backdropClick'));

  // Todo: Reuse streaming code from teams
  return (
    <Dialog {...props}>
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
        <CreditCardInfo />
        <Suspense fallback={<OrderSummarySkeleton />}>
          <OrderSummary control={control} />
        </Suspense>
      </DialogContent>
      <DialogActions>
        <Button variant="text" onClick={close}>
          <Trans id="settings.gift-subscription.confirm.cancel">Cancel</Trans>
        </Button>
        <Button onClick={onConfirm}>
          <Trans id="settings.gift-subscription.confirm.submit">Confirm</Trans>
        </Button>
      </DialogActions>
    </Dialog>
  );
}
