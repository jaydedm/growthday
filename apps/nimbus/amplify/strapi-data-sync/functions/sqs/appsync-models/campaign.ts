import { AppSyncModel } from '../types';

export const CampaignModel: AppSyncModel = {
  name: 'Campaign',
  primaryKey: 'id',
  selectionSet: ['id', 'readableTitle', 'isDefault', 'offeringStackId']
};
