/**
 * @type {import('@types/aws-lambda').APIGatewayProxyHandler}
 */
const axios = require("axios");

const { fetchParameters } = require("./utils/ssm");
// const { checkKeycloakUserExists } = require("./utils/keycloak");

exports.handler = async (event) => {
  const parameters = await fetchParameters([
    // "keycloak-admin-client-id",
    // "keycloak-admin-client-secret",
    // "keycloak-realm",
    // "keycloak-url",
    "recaptcha-secret",
  ]);
  // Run only for organic signup, skip anything done with user migration or admin api.
  if (event.triggerSource === "PreSignUp_SignUp") {
    // const email = event.request?.userAttributes?.email?.toLowerCase();
    // if (email) {
    //   const { userExists } = await checkKeycloakUserExists(parameters, email);
    //   if (userExists) {
    //     throw new Error("ACCOUNT_EXISTS_ERROR");
    //   }
    // }

    // Couldn't find a better way to skip captcha. Currently it is sent in client metadata from the clint itself.
    if (!event.request?.clientMetadata?.bypassCaptcha) {
      const captcha = event.request.validationData?.captcha;
      if (!captcha) {
        throw new Error("CAPTCHA_MISSING_ERROR");
      }
      const response = await axios.post(
        `https://www.google.com/recaptcha/api/siteverify?secret=${parameters["recaptcha-secret"]}&response=${captcha}`,
        {},
      );
      if (!response?.data?.success) {
        throw new Error("CAPTCHA_VERIFICATION_ERROR");
      }
    }
  }

  event.response.autoConfirmUser = true;
  event.response.autoVerifyEmail = true;

  return event;
};
