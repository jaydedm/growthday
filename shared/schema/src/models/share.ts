import { a } from "@aws-amplify/backend";

export const ShareModel = a.model({
  description: a.string(),
  landscapeImage: a.hasOne("Image"),
  portraitImage: a.hasOne("Image"),
  title: a.string(),
});
