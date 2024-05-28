import { EntityImageInput, EntityImageType } from "../types";

export function toEntityImage(
  input: any,
  entityImageType: EntityImageType,
): EntityImageInput {
  return {
    height: input.height,
    entityImageType,
    url: input.url,
    width: input.width,
  };
}
