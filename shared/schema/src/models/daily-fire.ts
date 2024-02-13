import { a } from "@aws-amplify/backend";
import { ContentTagType } from "../types/content-tag";
import { ProgressModel } from "./progress";

export const DailyFireModel = a.model({
  assets: a.hasMany("Asset"),
  category: a.string(),
  description: a.string(),
  duration: a.integer(),
  eligibility: a.hasOne("Eligibility"),
  images: a.hasMany("Image"),
  parentId: a.id(),
  playbackContent: a.hasMany("Asset"),
  progress: a.hasOne("Progress"),
  publishedAt: a.date(),
  rewardCoinsCount: a.integer(),
  shareContent: a.hasOne("Share"),
  sortTitle: a.string().required(),
  subtitle: a.string(),
  // This cannot be array
  tags: ContentTagType,
  title: a.string().required(),
  validUntil: a.date(),
  visibility: a.enum(["HIDDEN", "PRIVATE", "PUBLIC"]),
});
