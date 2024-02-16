import { defineData } from "@aws-amplify/backend";
import { schema } from "./schema";

const lambdaStrapiSyncRole = process.env["STRAPI_SYNC_LAMBDA_ROLE"] ?? "";

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: "userPool",
    apiKeyAuthorizationMode: {
      expiresInDays: 30,
    },
    allowListedRoleNames: [lambdaStrapiSyncRole],
  },
});
