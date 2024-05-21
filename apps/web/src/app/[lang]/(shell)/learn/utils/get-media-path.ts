import { kebabCase } from 'change-case';
import pluralize from 'pluralize';
// import { ListEntityItem } from '../types';

export function getMediaPath(media: any /*ListEntityItem*/) {
  return `/learn/${kebabCase(pluralize(media.entityType))}/${media.slugId}`;
}
