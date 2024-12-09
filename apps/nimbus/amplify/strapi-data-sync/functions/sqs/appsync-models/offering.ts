import { AppSyncModel } from '../types';

export const OfferingModel: AppSyncModel = {
  name: 'Offering',
  primaryKey: 'id',
  selectionSet: [
    'id',
    'readableTitle',
    'heading',
    'image.height',
    'image.width',
    'image.url',
    'image.cdnId',
    'media.locator',
    'media.title',
    'media.description',
    'media.assetType',
    'description',
    'cta',
    'type',
    'redirectUrl',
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

export const OfferingStackModel: AppSyncModel = {
  name: 'OfferingStack',
  primaryKey: 'id',
  selectionSet: ['id', 'readableTitle', 'offeringId', 'orderBumpId']
};

export const OfferingStackUpsellModel: AppSyncModel = {
  name: 'OfferingStackUpsell',
  primaryKey: 'id',
  selectionSet: [
    'id',
    'offeringId',
    'upsellYesId',
    'upsellNoId',
    'offeringStackId'
  ]
};
