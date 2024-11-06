import { AppSyncModel } from '../types';

export const ProductModel: AppSyncModel = {
  name: 'Product',
  primaryKey: 'stripePriceId',
  selectionSet: [
    'readableTitle',
    'title',
    'source',
    'frequency',
    'stripePriceId',
    'stripeProductId',
    'productSku',
    'subscriptionGroup',
    'subscriptionGroupOrder',
    'entitlement.identifier',
    'entitlement.revenueCatEntitlementId'
  ]
};
