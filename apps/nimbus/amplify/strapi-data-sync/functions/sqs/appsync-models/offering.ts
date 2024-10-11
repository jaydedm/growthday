import { AppSyncModel } from '../types';

export const OfferingModel: AppSyncModel = {
  name: 'Offering',
  primaryKey: 'slugId',
  selectionSet: [
    'title',
    'slugId',
    'isDefault',
    'image.height',
    'image.width',
    'image.url',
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
