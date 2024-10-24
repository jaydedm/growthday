import { AppSyncModel } from '../types';

export const EntityModel: AppSyncModel = {
  name: 'Entity',
  primaryKey: 'id',
  selectionSet: [
    'id',
    'entityType',
    'title',
    'description',
    'publishAt',
    'validUntil',
    'liveState',
    'startTime',
    'duration',
    'redirectId',
    'visibility',
    'shareContent.title',
    'shareContent.description',
    'shareContent.images.height',
    'shareContent.images.width',
    'shareContent.images.imageType',
    'shareContent.images.url',
    'images.height',
    'images.width',
    'images.imageType',
    'images.url',
    'order',
    'rootEntityId',
    'parentId',
    'requiredEntitlements',
    'enforceEntitlementsAt'
  ]
};

export const EntityRelationsModel: AppSyncModel = {
  name: 'EntityRelations',
  primaryKey: 'id',
  selectionSet: ['childId']
};
