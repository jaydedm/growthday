import { AppSyncModel } from '../types';

export const OfferingModel: AppSyncModel = {
  name: 'Offering',
  primaryKey: 'id',
  selectionSet: [
    'id',
    'title',
    'image.height',
    'image.width',
    'image.url',
    'image.cdnId',
    'description',
    'cta',
    'features.title',
    'features.icon',
    'overrides.skipCreditCard',
    'overrides.trialDuration',
    'overrides.trialFrequency'
  ]
};

export const OfferingProductModel: AppSyncModel = {
  name: 'OfferingProduct',
  primaryKey: 'id',
  selectionSet: ['offeringId', 'productId']
};
