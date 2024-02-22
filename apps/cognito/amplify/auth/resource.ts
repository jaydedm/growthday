import { defineAuth, defineFunction, secret } from "@aws-amplify/backend";

export const auth = defineAuth({
  name: "GrowthDayRealm",
  loginWith: {
    email: true
  },
  userAttributes: {
    profilePicture: {
      mutable: true,
      required: false
    },
    fullname: {
      mutable: true,
      required: false
    },
    phoneNumber: {
      mutable: true,
      required: false
    },
    email: {
      mutable: false,
      required: true
    },
    timezone: {
      mutable: true,
      required: false
    },
    locale: {
      mutable: true,
      required: false
    },
    address: {
      mutable: true,
      required: false
    }
  },
  triggers: {
    preSignUp: defineFunction({
      entry: "./functions/pre-sign-up-handler.ts"
    }),
    userMigration: defineFunction({
      entry: "./functions/user-migration-handler.ts",
      timeoutSeconds: 10,
      environment: {
        KEYCLOAK_URL: secret("keycloak-url"),
        KEYCLOAK_REALM: secret("keycloak-realm"),
        KEYCLOAK_CLIENT_ID: secret("keycloak-client-id"),
        KEYCLOAK_CLIENT_SECRET: secret("keycloak-client-secret"),
        KEYCLOAK_ADMIN_CLIENT_ID: secret("keycloak-admin-client-id"),
        KEYCLOAK_ADMIN_CLIENT_SECRET: secret("keycloak-admin-client-secret")
      }
    })
  }
});
