import { type ClientSchema, a, defineData } from "@aws-amplify/backend";
import { sqsSyncProcessorHandler } from "../strapi-data-sync/functions/sqs-sync-processor/resource";
import { getResourceName } from "../utils/get-resource-name";
import { assetSchema } from "./schema/asset";
import { cognitoUserSchema } from "./schema/cognito-user";
import { commentSchema } from "./schema/comment";
import { entitySchema } from "./schema/entity";
import { journalSchema } from "./schema/journal";
// import { lifescoreSchema } from "./schema/lifescore";
import { noteSchema } from "./schema/note";
import { playbackMediaSchema } from "./schema/playback-media";
import { recentPlayedSchema } from "./schema/recently-played";
import { userSchema } from "./schema/user";

const schema = a
  .schema({
    ...assetSchema,
    ...cognitoUserSchema,
    ...commentSchema,
    ...entitySchema,
    ...journalSchema,
    // ...lifescoreSchema,
    ...noteSchema,
    ...playbackMediaSchema,
    ...recentPlayedSchema,
    ...userSchema,
  })
  .authorization((allow) => [allow.resource(sqsSyncProcessorHandler)]);

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  name: getResourceName("Data"),
  schema,
  authorizationModes: {
    defaultAuthorizationMode: "apiKey",
    apiKeyAuthorizationMode: {
      expiresInDays: 30,
    },
  },
});
