import { AppSyncModel } from '../types';

export const DashboardCardModel: AppSyncModel = {
  name: 'DashboardCard',
  primaryKey: 'date',
  primaryKeyType: 'AWSDate'
};

export const DashboardCardItemModel: AppSyncModel = {
  name: 'DashboardCardItem',
  primaryKey: 'id',
  selectionSet: [
    'order',
    'type',
    'image',
    'date',
    'entityId',
    'customPrompt',
    'assessmentType'
  ]
};
