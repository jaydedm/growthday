import { a, type ClientSchema } from "@aws-amplify/backend";
import { AssetModel } from "./models/asset";
import { ContentTagModel } from "./models/content-tag";
import { DailyFireModel, DailyFireProgressModel } from "./models/daily-fire";
import { ImageModel } from "./models/image";
import { ShareModel } from "./models/share";

export const schema = a.schema({
  Asset: AssetModel,
  ContentTag: ContentTagModel,
  DailyFire: DailyFireModel,
  Image: ImageModel,
  DailyFireProgress: DailyFireProgressModel,
  Share: ShareModel,
});

export type Schema = ClientSchema<typeof schema>;