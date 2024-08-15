import { AppSyncModel } from '../types';

export const TagModel: AppSyncModel = {
  name: 'Tag',
  primaryKey: 'id',
  selectionSet: ['name']
};
