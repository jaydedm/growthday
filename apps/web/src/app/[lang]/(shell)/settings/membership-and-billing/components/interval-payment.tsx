import { Trans } from '@lingui/macro';

export type IntervalPaymentProps = { interval?: string | null };

export function IntervalPayment({ interval }: IntervalPaymentProps) {
  switch (interval?.toLowerCase()) {
    case 'day':
      return (
        <Trans id="settings.membership-and-billing.paymentFrequencyDaily">
          Daily Payment
        </Trans>
      );
    case 'month':
      return (
        <Trans id="settings.membership-and-billing.paymentFrequencyMonthly">
          Monthly Payment
        </Trans>
      );
    case 'week':
      return (
        <Trans id="settings.membership-and-billing.paymentFrequencyWeekly">
          Weekly Payment
        </Trans>
      );
    case 'year':
      return (
        <Trans id="settings.membership-and-billing.paymentFrequencyYearly">
          Yearly Payment
        </Trans>
      );
    default:
      return (
        <Trans id="settings.membership-and-billing.paymentFrequencyOneTime">
          One-Time Payment
        </Trans>
      );
  }
}
