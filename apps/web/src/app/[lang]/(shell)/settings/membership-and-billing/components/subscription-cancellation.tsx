'use client';

import { useCancelSubscription } from '@/api/payments/cancel';
import { StripeSubscription } from '@/api/payments/types';
import { AlertDialog } from '@/components/alert-dialog';
import { snackbarStore } from '@/stores/snackbar-store';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';
import {
  bindDialog,
  bindTrigger,
  usePopupState
} from 'material-ui-popup-state/hooks';
import { ReactNode } from 'react';

export type SubscriptionCancellationProps = {
  subscription?: StripeSubscription;
  buttonText?: ReactNode;
};

export function SubscriptionCancellation({
  subscription,
  buttonText
}: SubscriptionCancellationProps) {
  const { i18n } = useLingui();
  const { mutateAsync, isPending } = useCancelSubscription();
  const popupState = usePopupState({ variant: 'dialog' });

  if (!subscription || subscription?.canceledAt) {
    return null;
  }

  const eventData = {
    subscriptionId: subscription.id,
    subscriptionType: subscription.type,
    subscriptionStatus: subscription.status,
    subscriptionPeriodStart: subscription.periodStart,
    subscriptionPeriodEnd: subscription.periodEnd,
    subscriptionProductName: subscription.product.name,
    subscriptionPriceId: subscription.product.priceId,
    subscriptionProductId: subscription.product.productId,
    subscriptionBillingInterval: subscription.product.billingInterval,
    subscriptionSubscriptionGroup: subscription.product.subscriptionGroup,
    subscriptionAmount: subscription.item.amount,
    subscriptionCurrency: subscription.item.currency,
    subscriptionQuantity: subscription.item.quantity
  };

  const handleCancel = async () => {
    try {
      analytics.track('Cancellation Start', {
        element_id: 'subscription-cancellation',
        type: 'FORM',
        parent_id: 'Membership & Billing',
        context: eventData
      });
      await mutateAsync({ subscriptionId: subscription.id });
      analytics.track('Cancellation Success', {
        element_id: 'subscription-cancellation',
        type: 'FORM',
        parent_id: 'Membership & Billing',
        context: eventData
      });
    } catch (error) {
      console.error(error);
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'settings.membership-and-billing.errorMessage',
          message: 'Something went wrong. Please try again!'
        })
      );
    }
  };

  return (
    <>
      <AlertDialog
        {...bindDialog(popupState)}
        onConfirm={handleCancel}
        title={
          <Trans id="settings.membership-and-billing.membershipCancelTitle">
            Before You Cancel
          </Trans>
        }
        description={
          <Trans id="settings.membership-and-billing.membershipCancelDescription">
            Sorry to see you go! You&apos;ll still have access to attend
            community Meetups and take free challenges, however you won&apos;t
            be able to use Growth Tools or access premium content
          </Trans>
        }
      />
      <LoadingButton
        {...bindTrigger(popupState)}
        loading={isPending}
        variant="text"
        size="small"
        onClick={(event) => {
          analytics.track('Click', {
            element_id: 'cancel-subscription-button',
            type: 'BUTTON',
            parent_id: 'Membership & Billing',
            context: eventData
          });
          popupState.open(event);
        }}
      >
        {buttonText || (
          <Trans id="settings.membership-and-billing.cancelRenewal">
            Cancel Renewal
          </Trans>
        )}
      </LoadingButton>
    </>
  );
}
