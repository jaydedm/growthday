import {
  SearchEntityItem,
  ParentEntityItem,
  EntityItem,
  ListEntityItem,
} from '@/api/entities/types';
import kebabCase from 'lodash-es/kebabCase';
import pluralize from 'pluralize';

export function getEntityPath(
  entity?: ListEntityItem | SearchEntityItem | ParentEntityItem | EntityItem
) {
  if (entity?.entityType) {
    if (entity.rootSlugId && entity.rootSlugId !== entity.slugId) {
      return `/learn/${kebabCase(pluralize(entity.entityType))}/${entity.rootSlugId}/${entity.slugId}`;
    }
    return `/learn/${kebabCase(pluralize(entity.entityType))}/${entity.slugId}`;
  }
  return '/learn';
}
