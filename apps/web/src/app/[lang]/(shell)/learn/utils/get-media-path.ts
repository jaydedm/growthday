import {
  SearchEntityItem,
  ParentEntityItem,
  EntityItem,
} from '@/api/entities/types';
import { kebabCase } from 'change-case';
import pluralize from 'pluralize';

export function getMediaPath(
  media: SearchEntityItem | ParentEntityItem | EntityItem
) {
  return `/learn/${kebabCase(pluralize(media.entityType))}/${media.slugId}`;
}
