import type Stripe from 'stripe';
import type { Schema } from '../../data/resource';
import { compact } from '../../utils/compact';
import { keyBy } from '../../utils/key-by';
import { toDateString } from '../../utils/to-date-string';
import { ProductByStore } from './graphql/product';

/**
 * Maps a Stripe Subscription object to our StripeSubscription custom type.
 *
 * @param stripe - Stripe sdk
 * @param stripeSubscriptions - Subscription list from Stripe
 * @param dbProducts - Appsync product list
 * @returns Our StripeSubscription custom object array
 */
export async function mapStripeSubscriptions(
  stripe: Stripe,
  stripeSubscriptions: Stripe.Subscription[],
  dbProducts: ProductByStore[]
): Promise<Schema['StripeSubscription']['type'][]> {
  // We only need active, canceled, trialing, paused and past_due subscriptions
  // Stripe only allow one filter at a time, so we need to fetch all and filter locally
  const filteredStripeSubscriptions =
    stripeSubscriptions?.filter((subscription) =>
      ['active', 'canceled', 'trialing', 'past_due'].includes(
        subscription.status
      )
    ) ?? [];

  const dbProductsMap = keyBy(dbProducts, 'priceId');

  // Fetch products to get their name. We cannot expand products in subscriptions list as stripe does not allow
  // expansion to more that 4 levels deep.
  const stripeProductIds = filteredStripeSubscriptions.flatMap((subscription) =>
    subscription.items.data.map((item) => item.price.product as string)
  );

  const stripeProducts = await stripe.products.list({
    ids: stripeProductIds
  });

  const stripeProductsMap = keyBy(stripeProducts?.data, 'id');

  const mappedSubscriptions =
    filteredStripeSubscriptions.flatMap((subscription) =>
      subscription.items.data.map((item) => {
        const stripeProduct = stripeProductsMap?.[item.price.product as string];
        const dbProduct = dbProductsMap?.[item.price.id as string];

        if (!stripeProduct || !dbProduct) return null;

        let type: Schema['StripeSubscription']['type']['type'] = 'NONE';

        switch (true) {
          case !!subscription.metadata?.['team_id']:
            type = 'TEAMS';
            break;
          case !!subscription.metadata?.['GIFT_SUBSCRIPTION_RECEIVER_EMAIL']: // backward compatibility
          case !!subscription.metadata?.['gift_subscription_receiver_email']:
            type = 'GIFT_SUBSCRIPTION';
            break;
          case dbProduct.subscriptionGroup === 'MEMBERSHIP_PLANS':
            type = 'MEMBERSHIP';
            break;
        }

        return {
          id: subscription.id,
          scheduleId:
            typeof subscription.schedule === 'string'
              ? subscription.schedule
              : null,
          status: subscription.status,
          periodStart: toDateString(subscription.current_period_start),
          periodEnd: toDateString(subscription.current_period_end),
          trialStart: toDateString(subscription.trial_start),
          trialEnd: toDateString(subscription.trial_end),
          canceledAt: toDateString(subscription.canceled_at),
          endedAt: toDateString(subscription.ended_at),
          createdAt: toDateString(subscription.created),
          startDate: toDateString(subscription.start_date),
          product: dbProduct,
          type,
          item: {
            id: item.id,
            name: stripeProduct.name,
            priceId: item.price.id,
            interval: item.price.recurring?.interval,
            amount: item.price.unit_amount || 0,
            currency: item.price.currency,
            quantity: item.quantity || 1
          }
        } as Schema['StripeSubscription']['type'];
      })
    ) ?? [];

  // Filter out null values
  return compact(mappedSubscriptions);
}
