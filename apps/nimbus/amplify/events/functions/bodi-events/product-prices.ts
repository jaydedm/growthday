export interface BodiProduct {
  productId: string;
  name: string;
  price: number;
  currency: string;
}

/**
 * A hardcoded collection of BODi subscriptions, including their prices
 * and currencies. We decided not to store prices in Strapi because
 * they are subject to change and could easily fall out of sync with
 * Apple or Stripe.
 *
 * The prices are used in Braze custom and purchase events.
 *
 * Marketing has decided to use Gross USD prices for reporting both USD and
 * CAD BODi products. Therefore, all prices are reported in USD.
 */
const BODI_PRODUCTS: BodiProduct[] = [
  // Mastery YEAR
  {
    productId: 'MDUSGDAYALL301',
    name: 'BODi Mastery Annual (USD)',
    price: 499,
    currency: 'USD'
  },
  {
    productId: 'MDCAGDAYALL301',
    name: 'BODi Mastery Annual (CAD)',
    price: 499,
    currency: 'USD'
  },
  {
    productId: 'MDUSGDAYALL401',
    name: 'BODi Mastery Annual (USD)',
    price: 499,
    currency: 'USD'
  },
  {
    productId: 'MDCAGDAYALL401',
    name: 'BODi Mastery Annual (CAD)',
    price: 499,
    currency: 'USD'
  },
  // Mastery MONTH
  {
    productId: 'MDUSGDAYMO302',
    name: 'BODi Mastery Monthly (USD)',
    price: 49,
    currency: 'USD'
  },
  {
    productId: 'MDCAGDAYMO302',
    name: 'BODi Mastery Monthly (CAD)',
    price: 49,
    currency: 'USD'
  },
  {
    productId: 'MDUSGDAYMO402',
    name: 'BODi Mastery Monthly (USD)',
    price: 49,
    currency: 'USD'
  },
  {
    productId: 'MDCAGDAYMO402',
    name: 'BODi Mastery Monthly (CAD)',
    price: 49,
    currency: 'USD'
  },
  // Pro YEAR
  {
    productId: 'MDUSGDAYANNU301',
    name: 'BODi Pro Annual (USD)',
    price: 299,
    currency: 'USD'
  },
  {
    productId: 'MDCAGDAYANNU301',
    name: 'BODi Pro Annual (CAD)',
    price: 299,
    currency: 'USD'
  },
  {
    productId: 'MDUSGDAYANNU401',
    name: 'BODi Pro Annual (USD)',
    price: 299,
    currency: 'USD'
  },
  {
    productId: 'MDCAGDAYANNU401',
    name: 'BODi Pro Annual (CAD)',
    price: 299,
    currency: 'USD'
  },
  // Pro MONTH
  {
    productId: 'MDUSGDAYMO301',
    name: 'BODi Pro Month (USD)',
    price: 29,
    currency: 'USD'
  },
  {
    productId: 'MDCAGDAYMO301',
    name: 'BODi Pro Month (CAD)',
    price: 29,
    currency: 'USD'
  },
  {
    productId: 'MDUSGDAYMO401',
    name: 'BODi Pro Month (USD)',
    price: 29,
    currency: 'USD'
  },
  {
    productId: 'MDCAGDAYMO401',
    name: 'BODi Pro Month (CAD)',
    price: 29,
    currency: 'USD'
  }
];

export const bodiProductsMap: Map<string, BodiProduct> = new Map(
  BODI_PRODUCTS.map((it) => [it.productId, it])
);
