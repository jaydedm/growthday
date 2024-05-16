import { type ClientSchema, a, defineData } from "@aws-amplify/backend";
import { assetSchema } from "./schema/asset";
import { commentSchema } from "./schema/comment";
import { contentTagSchema } from "./schema/content-tag";
import { entitySchema } from "./schema/entity";
import { imageSchema } from "./schema/image";
import { journalSchema } from "./schema/journal";
import { shareContentSchema } from "./schema/share-content";
import { userSchema } from "./schema/user";
import { noteSchema } from "./schema/note";

const schema = a.combine([
  noteSchema,
  journalSchema,
  assetSchema,
  // commentSchema,
  // contentTagSchema,
  // entitySchema,
  imageSchema,
  shareContentSchema,
  // userSchema,
]);

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: "apiKey",
    apiKeyAuthorizationMode: {
      expiresInDays: 30,
    },
  },
});
