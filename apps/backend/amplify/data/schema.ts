import { a, type ClientSchema } from "@aws-amplify/backend";
import * as Models from './models';

export const schema = a.schema({
  Asset: Models.AssetModel,
  ContentTag: Models.ContentTagModel,
  DailyFire: Models.DailyFireModel,
  Image: Models.ImageModel,
  DailyFireProgress: Models.DailyFireProgressModel,
  Share: Models.ShareModel,
});

export type Schema = ClientSchema<typeof schema>;