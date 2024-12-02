import { AppSyncModel } from '../types';

export const ProductModel: AppSyncModel = {
  name: 'Product',
  primaryKey: 'id',
  selectionSet: [
    'id',
    'name',
    'productNamespace',
    'source',
    'billingInterval',
    'businessUnit',
    'productCategory',
    'priceId',
    'productId',
    'subscriptionGroup',
    'entitlement.identifier',
    'entitlement.revenueCatEntitlementId'
  ]
};
