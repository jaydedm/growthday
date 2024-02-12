import { a, type ClientSchema } from "@aws-amplify/backend";
import { AssetModel } from "./models/asset";
import { ContentTagModel } from "./models/content-tag";
import { DailyFireModel } from "./models/daily-fire";
import { EligibilityModel } from "./models/eligibility";
import { ImageModel } from "./models/image";
import { ProgressModel } from "./models/progress";
import { ShareModel } from "./models/share";
import { UpsellModel } from "./models/upsell";
import { UpsellContentModel } from "./models/upsell-content";

export const schema = a
  .schema({
    Asset: AssetModel,
    ContentTag: ContentTagModel,
    DailyFire: DailyFireModel,
    Eligibility: EligibilityModel,
    Image: ImageModel,
    Progress: ProgressModel,
    Share: ShareModel,
    Upsell: UpsellModel,
    UpsellContent: UpsellContentModel,
  })
  .authorization([a.allow.owner(), a.allow.public().to(["read"])]);

export type Schema = ClientSchema<typeof schema>;
