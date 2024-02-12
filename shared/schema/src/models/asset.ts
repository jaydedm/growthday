import { a } from "@aws-amplify/backend";

export const AssetModel = a.model({
  locator: a.string(),
  title: a.string(),
  type: a.enum(["AUDIO", "PDF", "URL", "VIDEO", "VIMEO_ID", "WISTIA_ID"]),
});
