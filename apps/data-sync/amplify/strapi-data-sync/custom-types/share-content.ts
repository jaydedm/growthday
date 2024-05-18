import {
  EntityImageType,
  EntityShareContentInput,
} from "../../../__generated__/graphql";
import { toMarkdown } from "../../utils/markdown";
import { toEntityImage } from "./entity-image";

export function toShareContent(input: any): EntityShareContentInput | null {
  return {
    title: input.title,
    description: toMarkdown(input.description),
    images: [
      ...(input.landscapeImage
        ? [toEntityImage(input.landscapeImage, EntityImageType.LANDSCAPE)]
        : []),
      ...(input.portraitImage
        ? [toEntityImage(input.portraitImage, EntityImageType.PORTRAIT)]
        : []),
    ],
  };
}
