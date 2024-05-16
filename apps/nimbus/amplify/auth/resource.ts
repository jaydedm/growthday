import { defineAuth } from "@aws-amplify/backend";
import { preSignUp } from "../functions/auth/pre-signup/resource";

/**
 * Define and configure your auth resource
 * @see https://docs.amplify.aws/gen2/build-a-backend/auth
 */
export const auth = defineAuth({
  loginWith: {
    email: true,
  },
  userAttributes: {
    email: {
      mutable: true,
      required: true,
    },
    address: {
      mutable: true,
      required: false,
    },
    locale: {
      mutable: true,
      required: false,
    },
    givenName: {
      mutable: true,
      required: false,
    },
    phoneNumber: {
      mutable: true,
      required: false,
    },
    profilePicture: {
      mutable: true,
      required: false,
    },
    timezone: {
      mutable: true,
      required: false,
    },
  },
  groups: ["admin", "content"],
  triggers: {
    preSignUp,
  },
});
