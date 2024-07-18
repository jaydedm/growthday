import { EntityType } from '@/__generated__/API';
import {
  SearchEntityItem,
  ParentEntityItem,
  EntityItem,
  ListEntityItem
} from '@/api/entities/types';
import urlJoin from 'proper-url-join';

const routeMap: Record<EntityType, string> = {
  [EntityType.COURSE]: 'courses',
  [EntityType.COURSE_LESSON]: 'courses',
  [EntityType.COURSE_CHAPTER]: 'courses',
  [EntityType.DAILYFIRE]: '', // TODO: daily fire history, share link
  [EntityType.FEATURED_VIDEO]: '', // TODO: featured video history, share link
  [EntityType.REPLAY]: 'replays',
  [EntityType.EVENT]: 'event'
};

export function getEntityPath(
  entity?: ListEntityItem | SearchEntityItem | ParentEntityItem | EntityItem
) {
  const parts: string[] = [];
  if (entity?.entityType) {
    const entityPath = routeMap[entity.entityType as EntityType];
    if (entityPath) {
      parts.push(...entityPath);
    }
    if (entity.rootSlugId && entity.rootSlugId !== entity.slugId) {
      parts.push(entity.rootSlugId);
    }
    if (entity.slugId) {
      parts.push(entity.slugId);
    }
  }

  // @ts-ignore
  return urlJoin(...parts);
}
