import { AppSyncModel } from '../types';

export const ProductModel: AppSyncModel = {
  name: 'Product',
  primaryKey: 'id',
  selectionSet: [
    'id',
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
