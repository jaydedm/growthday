import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

import { BillingInterval } from '../../common/client/nimbus-client';

dayjs.extend(utc);

/**
 * Expiration date is calculated as exactly +1 month for MONTHLY or +1 year for YEARLY
 * subscription from a subscription create date (anchor date in Stripe terminology).
 *
 * Subscription cycle/renewal is managed by a partner. The partner is responsible to charge a
 * customer and trigger the integration API with the correct renewal start date. This applied to
 * both shorter month (e.g. February 28) or leap year.
 *
 * Let's take an example:
 * - BODi creates a sub on January 31
 * - expiration is set to February 28
 * - BODi should call `/renewal` on February 28 with start date February 28
 * - expiration is set to March
 */
export function calcSubscriptionExpiryOnRenewal(
  subscriptionStart: Date,
  subscriptionRenewed: Date | null,
  renewalStart: Date,
  billingInterval: BillingInterval
): Date {
  let dateTime = dayjs.utc(renewalStart);

  const roundToLastDayOfMonth =
    billingInterval === BillingInterval.MONTH &&
    isLastDayOfMonth(dateTime) &&
    (subscriptionRenewed !== null
      ? isLastDayOfMonth(dayjs.utc(subscriptionRenewed))
      : isLastDayOfMonth(dayjs.utc(subscriptionStart)));

  dateTime =
    billingInterval === BillingInterval.MONTH
      ? dateTime.add(1, 'month').utc()
      : dateTime.add(1, 'year').utc();

  if (roundToLastDayOfMonth) {
    dateTime = dateTime.set('date', dateTime.endOf('month').get('date')).utc();
  }

  return dateTime.toDate();
}

function isLastDayOfMonth(dateTime: dayjs.Dayjs): boolean {
  return dateTime.isSame(dateTime.endOf('month'), 'day');
}
