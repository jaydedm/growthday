import { AppSyncModel } from '../types';

export const ProductModel: AppSyncModel = {
  name: 'Product',
  primaryKey: 'stripePriceId',
  selectionSet: [
    'readableTitle',
    'title',
    'frequency',
    'stripePriceId',
    'stripeProductId'
  ]
};
