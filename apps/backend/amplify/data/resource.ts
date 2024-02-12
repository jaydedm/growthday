import { defineData } from "@aws-amplify/backend";
import { schema } from "@shared/schema";

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: "userPool",
  },
});
