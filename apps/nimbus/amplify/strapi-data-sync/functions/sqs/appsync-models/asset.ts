import { AppSyncModel } from '../types';

export const AssetModel: AppSyncModel = {
  name: 'Asset',
  primaryKey: 'id',
  selectionSet: [
    'locator',
    'title',
    'description',
    'assetType',
    'entityId',
    'offeringId'
  ]
};
