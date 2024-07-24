import { EntityType } from '@/__generated__/API';
import {
  SearchEntityItem,
  ParentEntityItem,
  EntityItem,
  ListEntityItem
} from '@/api/entities/types';
import urlJoin from 'proper-url-join';

const routeMap: Partial<Record<EntityType, string[]>> = {
  [EntityType.COURSE]: ['learn', 'courses'],
  [EntityType.COURSE_LESSON]: ['learn', 'courses'],
  [EntityType.COURSE_CHAPTER]: ['learn', 'courses'],
  [EntityType.REPLAY]: ['learn', 'replays'],
  [EntityType.EVENT]: ['learn', 'events']
};

export function getEntityPath(
  entity?: ListEntityItem | SearchEntityItem | ParentEntityItem | EntityItem
) {
  const parts: string[] = [];
  if (entity?.entityType) {
    if (
      [EntityType.DAILYFIRE, EntityType.FEATURED_VIDEO].includes(
        entity.entityType as EntityType
      )
    ) {
      return '/';
    }
    const entityPath = routeMap[entity.entityType as EntityType];
    if (entityPath) {
      parts.push(...entityPath);
    }
    if (
      entity.rootSlugId &&
      entity.rootSlugId !== entity.slugId &&
      entity.entityType !== EntityType.DAILYFIRE
    ) {
      parts.push(entity.rootSlugId);
    }
    if (entity.slugId) {
      parts.push(entity.slugId);
    }
  }

  // @ts-ignore
  return urlJoin(...parts);
}
