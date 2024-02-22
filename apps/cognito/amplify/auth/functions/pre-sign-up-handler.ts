import type { PreSignUpTriggerHandler } from "aws-lambda";

/**
 * An AWS Lambda function handler for the Cognito Pre-Signup trigger. This handler is invoked when a new user signs up.
 * It automatically confirms the user and verifies the user's email address, bypassing the need for any confirmation steps.
 *
 * @param event - The AWS Lambda `PreSignUpTriggerEvent` object.
 * @returns The modified event object with `autoConfirmUser` and `autoVerifyEmail` set to `true`.
 */
export const handler: PreSignUpTriggerHandler = async (event) => {
  event.response.autoConfirmUser = true;
  event.response.autoVerifyEmail = true;
  return event;
};
