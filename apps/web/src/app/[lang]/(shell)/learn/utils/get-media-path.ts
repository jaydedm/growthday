import { kebabCase } from 'change-case';
import pluralize from 'pluralize';
import { Entity } from '@/__generated__/API';

export function getMediaPath(media: Entity) {
  return `/learn/${kebabCase(pluralize(media.type))}/${media.slugId}`;
}
