import { EntityImageInput, EntityImageType } from "../types";

export function toEntityImage(
  input: any,
  imageType: EntityImageType,
): EntityImageInput {
  return {
    height: input.height,
    imageType,
    url: input.url,
    width: input.width,
  };
}
