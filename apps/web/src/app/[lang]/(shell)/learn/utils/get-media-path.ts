import { kebabCase } from 'change-case';
import pluralize from 'pluralize';
import { EntityItem } from '../../api/entities/types';

export function getMediaPath(media: EntityItem) {
  return `/learn/${kebabCase(pluralize(media.type))}/${media.slugId}`;
}
