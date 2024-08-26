import { IFile } from '../strapi/file';
import { EntityImageInput, EntityImageType } from '../types';

export function toEntityImage(
  input: IFile,
  imageType: EntityImageType
): EntityImageInput {
  if (!input.url) {
    throw new Error('Invalid IFile: The "url" property is required.');
  }

  return {
    height: input.height,
    imageType,
    url: input.url,
    width: input.width
  };
}
