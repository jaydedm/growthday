import { AppSyncModel } from '../types';

export const ProductModel: AppSyncModel = {
  name: 'Product',
  primaryKey: 'id',
  selectionSet: [
    'id',
    'name',
    'description',
    'productNamespace',
    'store',
    'billingInterval',
    'businessUnit',
    'productCategory',
    'priceId',
    'productId',
    'subscriptionGroup',
    'entitlements.identifier',
    'entitlements.revenueCatEntitlementId'
  ]
};
