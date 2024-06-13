import { defineAuth } from "@aws-amplify/backend";
import { preSignUp } from "../functions/auth/pre-signup/resource";
import { getResourceName } from "../utils/get-resource-name";
import { updateCognitoUserHandler } from "../functions/mutations/update-cognito-user/resource";

/**
 * Define and configure your auth resource
 * @see https://docs.amplify.aws/gen2/build-a-backend/auth
 */
export const auth = defineAuth({
  name: getResourceName("Auth"),
  loginWith: {
    email: true
  },
  userAttributes: {
    address: {
      mutable: true,
      required: false
    },
    email: {
      mutable: true,
      required: true
    },
    familyName: {
      mutable: true,
      required: false
    },
    fullname: {
      mutable: true,
      required: false
    },
    givenName: {
      mutable: true,
      required: false
    },
    locale: {
      mutable: true,
      required: false
    },
    phoneNumber: {
      mutable: true,
      required: false
    },
    profilePicture: {
      mutable: true,
      required: false
    },
    timezone: {
      mutable: true,
      required: false
    }
  },
  groups: ["admin", "content"],
  triggers: {
    preSignUp
  },
  access: (allow) => [
    allow
      .resource(updateCognitoUserHandler)
      .to(["updateUserAttributes", "managePasswordRecovery"])
  ]
});
