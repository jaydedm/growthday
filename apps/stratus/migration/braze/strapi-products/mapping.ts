import {
  Product,
  BillingInterval,
  ProductNamespace,
  ProductStore,
  SubscriptionGroup,
  Entitlement
} from './types';
import { mapProductNamespaces } from './namespace';
import { mapEntitlements } from './entitlement';

/**
 * Maps a row object into `Entitlement`.
 */
export function toEntitlement(row: Record<string, any>): Entitlement {
  const identifier = row['name']?.trim();
  const revenueCatEntitlementId = row['revenuecat id']?.trim();
  const description = row['description']?.trim();

  checkNoWhitespaces(identifier, 'Identifier');

  return {
    identifier,
    revenueCatEntitlementId,
    description
  };
}

/**
 * Maps a row object into a structured `ProductNamespace`.
 */
export function toProductNamespace(row: Record<string, any>): ProductNamespace {
  const name = row['name']?.trim();

  checkNoWhitespaces(name, 'Name');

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
      mapProductNamespaces.get(
        row['base product namespace'].toLowerCase().trim()
      )?.id ?? 0,
    description: row['description'] ?? null,
    store: toProductStore(row),
    billingInterval: toBillingInterval(row),
    businessUnit: row['business unit'].toUpperCase(),
    productCategory: row['product category'].toUpperCase() ?? null,
    priceId: row['price id'] && row['price id'] != '' ? row['price id'] : null,
    productId: row['product id'] ?? null,
    subscriptionGroup: row['subscription group'],
    entitlements: [
      mapEntitlements.get(row['revenuecat entitlement'].toLowerCase().trim())
        ?.id ?? null
    ].filter((it) => it !== null)
  };
}

function toProductStore(row: Record<string, any>): ProductStore {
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

function checkNoWhitespaces(value: string, fieldName: string) {
  if (!value) {
    console.error(`ERROR: ${fieldName} is empty`);
  }

  if (/\s/.test(value)) {
    console.error(`ERROR: ${fieldName} contains whitespaces: '${value}'`);
  }
}
