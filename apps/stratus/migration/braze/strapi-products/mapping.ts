import { Product, ProductFrequency, ProductStore } from './types';

const entitlements = {
  '01_MASTERY': 1,
  '01_PRO': 2,
  '01_STARTER': 3
};

/**
 * Maps a row object into a structured `Product`.
 */
export function toProduct(row: Record<string, any>): Product {
  return {
    title: row['product name'],
    productNamespace: row['product namespace'],
    description: row['description'] ?? null,
    priceId: row['price id'] ?? null,
    productId: row['product id'] ?? null,
    source: toProductSource(row),
    frequency: toProductFrequency(row),
    entitlement: entitlements[row['entitlement']]
  };
}

function toProductSource(row: Record<string, any>): ProductStore {
  switch (row['source relation'].toLowerCase()) {
    case 'apple':
      return ProductStore.APP_STORE;
    case 'stripe_growthday':
      return ProductStore.STRIPE_OLD;
    case 'stripe_growthdayinc':
      return ProductStore.STRIPE_MAIN;
    case 'kajabi_payments':
      return ProductStore.KAJABI;
    case 'bodi':
      return ProductStore.BODI;
    default:
      return ProductStore.STRIPE_MAIN;
  }
}

function toProductFrequency(row: Record<string, any>): ProductFrequency {
  switch (row['billing interval'].toLowerCase()) {
    case 'month':
      return ProductFrequency.MONTH;
    case 'year':
      return ProductFrequency.YEAR;
    default:
      return ProductFrequency.ONE_TIME;
  }
}
