import { a } from "@aws-amplify/backend";

export const ImageModel = a.model({
  height: a.integer(),
  language: a.string(),
  type: a.enum([
    "BACKGROUND",
    "BANNER",
    "LANDSCAPE",
    "PORTRAIT",
    "THUMBNAIL",
    "TITLE",
  ]),
  url: a.string(),
  width: a.integer(),
});
