import { defineFunction } from "@aws-amplify/backend";

export { handler } from "./auth/pre-sign-up-handler";

export const preSignUpLambda = defineFunction({
  entry: "./auth/pre-sign-up-handler.ts",
});
