import { EntityShareContentInput } from '../types';
import { toHTML } from '../../../../utils/html';
import { toEntityImage } from './entity-image';

export function toShareContent(input: any): EntityShareContentInput | null {
  return {
    title: input.title || '',
    description: toHTML(input.description || ''),
    images: [
      ...(input.landscapeImage
        ? [toEntityImage(input.landscapeImage, 'LANDSCAPE')]
        : []),
      ...(input.portraitImage
        ? [toEntityImage(input.portraitImage, 'PORTRAIT')]
        : [])
    ]
  };
}
