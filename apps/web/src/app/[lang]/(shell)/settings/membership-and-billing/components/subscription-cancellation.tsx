'use client';

import { useCancelSubscription } from '@/api/payments/cancel';
import { StripeSubscription } from '@/api/payments/types';
import { StyledCheckbox } from '@/components/styled-checkbox';
import { AlertDialog } from '@/components/alert-dialog';
import { useAuthStore } from '@/stores/auth-store-provider';
import { snackbarStore } from '@/stores/snackbar-store';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import {
  bindDialog,
  bindTrigger,
  usePopupState
} from 'material-ui-popup-state/hooks';
import { useBoolean } from 'usehooks-ts';

export type SubscriptionCancellationProps = {
  subscription?: StripeSubscription;
  userName?: string;
};

type CancellationModalProps = {
  subscription: StripeSubscription;
  onCancel: () => void;
  eventData: Record<string, any>;
  isLoading: boolean;
  userName: string;
};

function MembershipCancellationModal({
  onCancel,
  eventData,
  isLoading
}: CancellationModalProps) {
  const popupState = usePopupState({ variant: 'dialog' });
  return (
    <>
      <AlertDialog
        {...bindDialog(popupState)}
        onConfirm={onCancel}
        title={
          <Trans id="settings.membership-and-billing.membershipCancelTitle">
            Before You Cancel
          </Trans>
        }
        invertActions
        confirmText={
          <Trans id="settings.membership-and-billing.membershipCancelConfirmButtonText">
            Proceed to Cancel
          </Trans>
        }
        cancelText={
          <Trans id="settings.membership-and-billing.membershipCancelSkipButtonText">
            Nevermind, In&apos;ll stay!
          </Trans>
        }
        description={
          <Trans id="settings.membership-and-billing.membershipCancelDescription">
            You&apos;ve made amazing progress on your journey! Canceling means
            losing access to premium tools, exclusive content, and expert
            guidance. But don&apos;t worry—you can still join free community
            meetups and challenges.
          </Trans>
        }
      />
      <LoadingButton
        {...bindTrigger(popupState)}
        loading={isLoading}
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
        <Trans id="settings.membership-and-billing.membershipCancelButtonText">
          Cancel Membership
        </Trans>
      </LoadingButton>
    </>
  );
}

function TeamsCancellationModal({
  onCancel,
  eventData,
  isLoading,
  subscription
}: CancellationModalProps) {
  const { value: checked, setValue: setChecked } = useBoolean();
  const popupState = usePopupState({ variant: 'dialog' });

  const formattedPeriodEndDate = dayjs
    .tz(subscription.periodEnd)
    .format('MMM DD, YYYY');

  return (
    <>
      <AlertDialog
        {...bindDialog(popupState)}
        confirmButtonProps={{ disabled: !checked }}
        onConfirm={onCancel}
        title={
          <Trans id="settings.membership-and-billing.teamsCancelTitle">
            Thank you for choosing GrowthDay
          </Trans>
        }
        confirmText={
          <Trans id="settings.membership-and-billing.teamsCancelConfirmButtonText">
            Cancel Subscriptions
          </Trans>
        }
        cancelText={
          <Trans id="settings.membership-and-billing.teamsCancelSkipButtonText">
            Nevermind
          </Trans>
        }
        description={
          <Stack direction="column" spacing={3}>
            <Typography color="text.secondary">
              <Trans id="settings.membership-and-billing.teamsCancelDescription">
                We&apos;re sorry to learn of your decision to discontinue your
                subscription. We want to give you and your team a huge THANK YOU
                for making us a part of your personal and professional
                development.
                <br />
                <br />
                Here&apos;s hoping we can serve you again in the future!
              </Trans>
            </Typography>

            <StyledCheckbox
              checked={checked}
              onChange={(event, isChecked) => setChecked(isChecked)}
              color="error"
              label={
                <Trans id="settings.membership-and-billing.teamsCancelDisclaimer">
                  Kindly note that upon confirming your cancelation, everyone on
                  your GrowthDay Teams plan will no longer have access to our
                  exclusive features following the conclusion of the current
                  billing cycle, which ends on {formattedPeriodEndDate}. They
                  can still continue to use GrowthDay and will be required to
                  take over their subscription.
                </Trans>
              }
            />
          </Stack>
        }
      />
      <LoadingButton
        {...bindTrigger(popupState)}
        loading={isLoading}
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
        <Trans id="settings.membership-and-billing.teamsCancelButtonText">
          Cancel Subscriptions
        </Trans>
      </LoadingButton>
    </>
  );
}

function GiftCancellationModal({
  onCancel,
  eventData,
  isLoading,
  userName
}: CancellationModalProps) {
  const popupState = usePopupState({ variant: 'dialog' });
  return (
    <>
      <AlertDialog
        {...bindDialog(popupState)}
        onConfirm={onCancel}
        title={
          <Trans id="settings.membership-and-billing.giftCancelTitle">
            Cancel Gift Subscription?
          </Trans>
        }
        invertActions
        confirmText={
          <Trans id="settings.membership-and-billing.giftCancelConfirmButtonText">
            Confirm Cancellation
          </Trans>
        }
        cancelText={
          <Trans id="settings.membership-and-billing.giftCancelSkipButtonText">
            Nevermind
          </Trans>
        }
        description={
          <Trans id="settings.membership-and-billing.giftCancelDescription">
            Are you sure you want to cancel this gift subscription? Once
            canceled, {userName} will lose access to their subscription benefits
            at the end of the billing cycle.
          </Trans>
        }
      />
      <LoadingButton
        {...bindTrigger(popupState)}
        loading={isLoading}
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
        <Trans id="settings.membership-and-billing.giftCancelButtonText">
          Cancel Renewal
        </Trans>
      </LoadingButton>
    </>
  );
}

function OtherCancellationModal({
  onCancel,
  eventData,
  isLoading,
  subscription
}: CancellationModalProps) {
  const popupState = usePopupState({ variant: 'dialog' });
  const subscriptionName = subscription.product.name;
  return (
    <>
      <AlertDialog
        {...bindDialog(popupState)}
        onConfirm={onCancel}
        title={
          <Trans id="settings.membership-and-billing.otherCancelTitle">
            Cancel {subscriptionName} Subscription?
          </Trans>
        }
        invertActions
        confirmText={
          <Trans id="settings.membership-and-billing.otherCancelConfirmButtonText">
            Confirm Cancellation
          </Trans>
        }
        cancelText={
          <Trans id="settings.membership-and-billing.otherCancelSkipButtonText">
            Nevermind
          </Trans>
        }
        description={
          <Trans id="settings.membership-and-billing.otherCancelDescription">
            Are you sure you want to cancel your {subscriptionName}{' '}
            subscription? Once canceled, you will lose access to this content at
            the end of your current billing cycle.
          </Trans>
        }
      />
      <LoadingButton
        {...bindTrigger(popupState)}
        loading={isLoading}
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
        <Trans id="settings.membership-and-billing.otherCancelButtonText">
          Cancel Subscription
        </Trans>
      </LoadingButton>
    </>
  );
}

export function SubscriptionCancellation({
  subscription,
  userName: userNameProp
}: SubscriptionCancellationProps) {
  const authStore = useAuthStore();
  const user = authStore.useTracked.user();
  const { i18n } = useLingui();
  const { mutateAsync, isPending } = useCancelSubscription();

  if (!subscription || subscription?.canceledAt) {
    return null;
  }

  const eventData: Record<string, any> = {
    subscription_id: subscription.id,
    subscription_type: subscription.type,
    subscription_status: subscription.status,
    subscription_period_start: subscription.periodStart,
    subscription_period_end: subscription.periodEnd,
    subscription_product_name: subscription.product.name,
    subscription_product_description: subscription.product.description,
    subscription_price_id: subscription.product.priceId,
    subscription_product_id: subscription.product.productId,
    subscription_billing_interval: subscription.product.billingInterval,
    subscription_subscription_group: subscription.product.subscriptionGroup,
    subscription_amount: subscription.item.amount,
    subscription_currency: subscription.item.currency,
    subscription_quantity: subscription.item.quantity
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

  const userName =
    userNameProp || `${user?.given_name ?? ''} ${user?.family_name ?? ''}`;

  const cancellationModalProps: CancellationModalProps = {
    onCancel: handleCancel,
    eventData,
    isLoading: isPending,
    subscription,
    userName
  };

  switch (subscription.type) {
    case 'MEMBERSHIP':
      return <MembershipCancellationModal {...cancellationModalProps} />;
    case 'TEAMS':
      return <TeamsCancellationModal {...cancellationModalProps} />;
    case 'GIFT_SUBSCRIPTION':
      return <GiftCancellationModal {...cancellationModalProps} />;
    default:
      return <OtherCancellationModal {...cancellationModalProps} />;
  }
}
