import { AppSyncModel } from '../types';

export const ProductModel: AppSyncModel = {
  name: 'Product',
  primaryKey: 'stripePriceId',
  selectionSet: ['title', 'frequency', 'stripePriceId', 'stripeProductId']
};
