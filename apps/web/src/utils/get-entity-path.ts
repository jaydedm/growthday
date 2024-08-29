import { EntityType } from '@/__generated__/API';
import {
  EntityItem,
  ListEntityItem,
  ParentEntityItem,
  SearchEntityItem
} from '@/api/entities/types';
import urlJoin, { Options } from 'proper-url-join';

const routeMap: Partial<Record<EntityType, string[]>> = {
  // challenge
  [EntityType.CHALLENGE]: ['learn', 'challenges'],
  [EntityType.CHALLENGE_DAY]: ['learn', 'challenges'],
  [EntityType.CHALLENGE_TASK_ITEM]: ['learn', 'challenges'],
  [EntityType.CHALLENGE_TASK_JOURNAL]: ['learn', 'challenges'],
  [EntityType.CHALLENGE_TASK_SHARE]: ['learn', 'challenges'],

  // course
  [EntityType.COURSE]: ['learn', 'courses'],
  [EntityType.COURSE_LESSON]: ['learn', 'courses'],
  [EntityType.COURSE_CHAPTER]: ['learn', 'courses'],

  // replay
  [EntityType.REPLAY]: ['learn', 'replays'],

  // keynotes
  [EntityType.EVENT]: ['learn', 'events'],

  // featured videos / improvement recommendations
  [EntityType.GROWTH_REC]: ['learn', 'featured']
};

export function getEntityPath(
  entity?: ListEntityItem | SearchEntityItem | ParentEntityItem | EntityItem,
  query?: Options['query']
) {
  const parts: string[] = [];

  if (entity && (entity.entityType as EntityType) in routeMap) {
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
  return urlJoin(...parts, { query });
}
