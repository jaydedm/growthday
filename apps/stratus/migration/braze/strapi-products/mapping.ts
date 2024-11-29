import {
  Product,
  BillingInterval,
  ProductNamespace,
  ProductStore,
  SubscriptionGroup
} from './types';
import { mapProductNamespaces } from './namespace';

const entitlements = {
  '01_MASTERY': 1,
  '01_PRO': 2,
  '01_STARTER': 3
};

/**
 * Maps a row object into a structured `ProductNamespace`.
 */
export function toProductNamespace(row: Record<string, any>): ProductNamespace {
  const name = row['name']?.trim();

  if (!name) {
    console.error('ERROR: Name is empty');
  }

  if (/\s/.test(name)) {
    console.error(`ERROR: ${name} contains whitespaces`);
  }

  return {
    name
  };
}

/**
 * Maps a row object into a structured `Product`.
 */
export function toProduct(row: Record<string, any>): Product {
  return {
    name: row['product name'],
    productNamespace:
      mapProductNamespaces.get(row['product namespace'].toLowerCase())?.id ?? 0,
    description: row['description'] ?? null,
    source: toProductSource(row),
    billingInterval: toBillingInterval(row),
    businessUnit: row['business unit'].toUpperCase(),
    productCategory: row['product category'].toUpperCase() ?? null,
    priceId: row['price id'] && row['price id'] != '' ? row['price id'] : null,
    productId: row['product id'] ?? null,
    subscriptionGroup: SubscriptionGroup.NONE,
    entitlement: entitlements[row['entitlement']]
  };
}

function toProductSource(row: Record<string, any>): ProductStore {
  switch (row['source relation'].toLowerCase()) {
    case 'apple':
      return ProductStore.APP_STORE;
    case 'stripe_growthday':
      return ProductStore.STRIPE_GROWTHDAY;
    case 'stripe_growthdayinc':
      return ProductStore.STRIPE_GROWTHDAYINC;
    case 'stripe_influencerpro':
      return ProductStore.STRIPE_INFLUENCERPRO;
    case 'stripe_influencerprocircle':
      return ProductStore.STRIPE_INFLUENCERPROCIRCLE;
    case 'kajabi_payments':
      return ProductStore.KAJABI;
    case 'google_play_store':
      return ProductStore.PLAY_STORE;
    case 'bodi':
      return ProductStore.BODI;
    default:
      return ProductStore.STRIPE_GROWTHDAYINC;
  }
}

function toBillingInterval(row: Record<string, any>): BillingInterval {
  switch (row['billing interval'].toLowerCase()) {
    case 'month':
      return BillingInterval.MONTH;
    case 'year':
      return BillingInterval.YEAR;
    default:
      return BillingInterval.ONE_TIME;
  }
}
