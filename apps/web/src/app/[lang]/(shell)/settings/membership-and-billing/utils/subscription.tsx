import { StripeSubscription } from '@/api/payments/types';
import { Trans } from '@lingui/macro';

export function getSubscriptionStatus(
  subscription?: StripeSubscription | null
) {
  const isTrial = subscription?.status === 'trialing';
  const isCanceled = !!subscription?.canceledAt;
  const isExpired = subscription?.status === 'canceled';
  const date = isExpired
    ? subscription?.endedAt
    : isTrial
      ? subscription?.trialEnd
      : subscription?.periodEnd;

  const dateLabel = isExpired ? (
    <Trans id="settings.membership-and-billing.expiredOn">Expired On</Trans>
  ) : isCanceled ? (
    <Trans id="settings.membership-and-billing.expiresOn">Expires On</Trans>
  ) : isTrial ? (
    <Trans id="settings.membership-and-billing.trialEnds">Trial Ends</Trans>
  ) : (
    <Trans id="settings.membership-and-billing.nextPaymentDue">
      Next Payment Due
    </Trans>
  );

  return {
    isTrial,
    isCanceled,
    isExpired,
    date,
    dateLabel
  };
}
