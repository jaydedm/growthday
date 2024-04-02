/**
 * @type {import('@types/aws-lambda').APIGatewayProxyHandler}
 */
const axios = require("axios");
const { checkKeycloakUserExists } = require("./utils/keycloak");

exports.handler = async (event) => {
  // Run only for organic signup, skip anything done with user migration or admin api.
  if (event.triggerSource === "PreSignUp_SignUp") {
    const email = event.request?.userAttributes?.email?.toLowerCase();
    if (email) {
      const { userExists } = await checkKeycloakUserExists(email);
      if (userExists) {
        throw new Error("ACCOUNT_EXISTS_ERROR");
      }
    }

    // Couldn't find a better way to skip captcha. Currently it is sent in client metadata from the clint itself.
    if (!event.request?.clientMetadata?.bypassCaptcha) {
      const captcha = event.request.validationData?.captcha;
      if (!captcha) {
        throw new Error("CAPTCHA_MISSING_ERROR");
      }
      const response = await axios.post(
        `https://www.google.com/recaptcha/api/siteverify?secret=${process.env.recaptchaSecret}&response=${captcha}`,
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
