import { Stripe } from 'stripe';
import { getSSMParameter } from '../utils/ssm-utils';

/**
 * Moved to a dedicated file so it can be mocked by Jest.
 */
export const stripeClient = new Stripe(
  await getSSMParameter('/config/growthday_prod/revenuecat.stripe.key')
);
