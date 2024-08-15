import { AppSyncModel } from '../types';

export const EntityModel: AppSyncModel = {
  name: 'Entity',
  primaryKey: 'slugId',
  selectionSet: [
    'slugId',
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
    'rootSlugId',
    'parentId'
  ]
};

export const EntityRelationsModel: AppSyncModel = {
  name: 'EntityRelations',
  primaryKey: 'id',
  selectionSet: ['childId']
};
