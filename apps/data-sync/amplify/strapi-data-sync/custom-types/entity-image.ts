import {
  EntityImageInput,
  EntityImageType,
} from "../../../__generated__/graphql";

export function toEntityImage(
  input: any,
  type: EntityImageType,
): EntityImageInput {
  return {
    height: input.height,
    type,
    url: input.url,
    width: input.width,
  };
}
