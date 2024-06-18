import { PreSignUpTriggerHandler } from "aws-lambda";
import {
  createUser,
  findUserByEmail,
  linkSocialAccount,
  setUserPassword
} from "../../utils/cognito";
import { env } from "$amplify/env/pre-sign-up";
import { Logger } from "@aws-lambda-powertools/logger";
import { LogLevel } from "@aws-lambda-powertools/logger/types";
import { generatePassword } from "../../utils/generate-password";

const logger = new Logger({
  serviceName: "PreSignUpTrigger",
  logLevel: env.LOG_LEVEL as LogLevel
});

/**
 * Retrieves the profile picture URL from the given input.
 *
 * The input can be either:
 * - A URL string (Google).
 * - A JSON string containing an object with a `data` property that has a `url` field (Facebook).
 *
 * If the input is empty or cannot be parsed, an empty string is returned.
 *
 * @param input - The input string which can be a URL or a JSON string containing the URL.
 * @returns The profile picture URL if the input is valid; otherwise, an empty string.
 */
function getProfilePictureUrl(input: string) {
  if (!input) return "";

  // First, try to parse the input as a URL.
  try {
    const url = new URL(input);
    return url.href;
  } catch (error) {
    logger.debug("Input is not a valid URL, trying as JSON", { input });
  }

  // Second, try to parse the input as JSON.
  try {
    const json = JSON.parse(input);
    if (json.data && json.data.url) {
      return json.data.url;
    }
  } catch (error) {
    logger.debug("Failed to parse input as JSON", { input });
  }

  logger.warn("Input could not be parsed as URL or JSON", { input });
  return "";
}

/**
 * Transforms user name to capitalize the provider part (Google, Facebook, etc.)
 *
 * We need to transform the provider to have the first letters capitalized when used to call
 * `adminLinkProviderForUser`.
 *
 * Example providerName: "Facebook_12324325436" or "Google_1237823478"
 * @param userName The userName from Cognito event
 * @returns Array with provider name and provider user ID
 */
function parseProviderInfo(userName: string): [string, string] {
  let [providerName, providerUserId] = userName.split("_");
  providerName = providerName.charAt(0).toUpperCase() + providerName.slice(1);
  return [providerName, providerUserId];
}

export const handler: PreSignUpTriggerHandler = async (event) => {
  // const parameters = await fetchParameters([
  //   // "keycloak-admin-client-id",
  //   // "keycloak-admin-client-secret",
  //   // "keycloak-realm",
  //   // "keycloak-url",
  // //   "recaptcha-secret",
  // ]);

  // Run only for organic signup, skip anything done with user migration or admin api.
  //   if (event.triggerSource === "PreSignUp_SignUp") {
  // const email = event.request?.userAttributes?.email?.toLowerCase();
  // if (email) {
  //   const { userExists } = await checkKeycloakUserExists(parameters, email);
  //   if (userExists) {
  //     throw new Error("ACCOUNT_EXISTS_ERROR");
  //   }
  // }

  // Couldn't find a better way to skip captcha. Currently it is sent in client metadata from the clint itself.
  //     if (!event.request?.clientMetadata?.bypassCaptcha) {
  //       const captcha = event.request.validationData?.captcha;
  //       if (!captcha) {
  //         throw new Error("CAPTCHA_MISSING_ERROR");
  //       }
  //       const response = await axios.post(
  //         `https://www.google.com/recaptcha/api/siteverify?secret=${parameters["recaptcha-secret"]}&response=${captcha}`,
  //         {}
  //       );
  //       if (!response?.data?.success) {
  //         throw new Error("CAPTCHA_VERIFICATION_ERROR");
  //       }
  //     }
  //   }

  logger.info("Handling pre-sign-up event", { userName: event.userName });
  logger.debug("Event", { event });

  const { triggerSource, userPoolId, userName, request } = event;

  // Note: triggerSource can be either PreSignUp_SignUp or PreSignUp_ExternalProvider or PreSignUp_AdminCreateUser depending on how the user signed up
  // incase signup is done with email and password then triggerSource is PreSignUp_SignUp
  // incase signup is done with Google then triggerSource is PreSignUp_ExternalProvider
  // incase admin creates the user through API or cognito dashboard then triggerSource is PreSignUp_AdminCreateUser

  switch (triggerSource) {
    case "PreSignUp_ExternalProvider": {
      // If a user signed up with an external provider, then we need to link the social account to the user pool.
      const {
        userAttributes: { email, given_name, family_name, picture, name }
      } = request;

      // if the user is found then we link the social account to the user pool
      const user = await findUserByEmail({ email, userPoolId });

      const [providerName, providerUserId] = parseProviderInfo(userName);

      // if the user is found then we link the social account to the user pool
      if (user) {
        logger.info("user found", {
          user,
          providerName,
          providerUserId
        });

        const linkSocialAccountResponse = await linkSocialAccount({
          userPoolId,
          cognitoUsername: user.Username,
          providerName: providerName,
          providerUserId: providerUserId
        });

        logger.info("social account linked", {
          response: linkSocialAccountResponse
        });

        // return the event to continue the signup process
        return event;
      } else {
        // if the user is not found then we need to create the user in the user pool
        logger.info("user not found");

        // 1. create a native cognito account
        const newUser = await createUser(
          {
            userPoolId,
            email
          },
          {
            given_name,
            family_name,
            name,
            email,
            picture: getProfilePictureUrl(picture),
            email_verified: "true"
          }
        );

        if (!newUser) {
          logger.error("Failed to create user");
          throw new Error("Failed to create user");
        }

        logger.info("new user account created", { newUser });

        // 2. change the password, to change status from FORCE_CHANGE_PASSWORD to CONFIRMED
        const setUserPasswordResponse = await setUserPassword({
          userPoolId,
          username: newUser.Username,
          password: generatePassword()
        });

        logger.info("new password set for the account", {
          response: setUserPasswordResponse
        });

        // 3. merge the social and the native accounts
        const linkSocialAccountResponse = await linkSocialAccount({
          userPoolId,
          cognitoUsername: newUser.Username,
          providerName,
          providerUserId
        });

        logger.info("social account linked", {
          response: linkSocialAccountResponse
        });
      }
      break;
    }

    case "PreSignUp_SignUp": {
      // set the email_verified to true so that the user doesn't have to verify the email
      // set the autoConfirmUser to true so that the user doesn't have to confirm the signup
      event.response.autoConfirmUser = true;
      event.response.autoVerifyEmail = true;
      break;
    }
  }

  return event;
};
