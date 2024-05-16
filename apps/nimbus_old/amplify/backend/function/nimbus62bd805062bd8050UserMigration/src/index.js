/* Amplify Params - DO NOT EDIT
	AUTH_NIMBUS62BD805062BD8050_USERPOOLID
	ENV
	REGION
Amplify Params - DO NOT EDIT */

const { fetchParameters } = require("./utils/ssm");

const {
  authenticateKeycloakUser,
  checkKeycloakUserExists,
} = require("./utils/keycloak");

/**
 * AWS Lambda handler for user migration triggers, supporting user authentication and password reset flows with Keycloak.
 *
 * @param {UserMigrationTriggerEvent} event - The AWS Lambda `UserMigrationTriggerEvent` object.
 * @returns {Promise<UserMigrationTriggerEvent>} The modified event object based on the outcome of the user migration handling.
 */
exports.handler = async (event) => {
  const parameters = await fetchParameters([
    "keycloak-admin-client-id",
    "keycloak-admin-client-secret",
    "keycloak-client-id",
    "keycloak-client-secret",
    "keycloak-realm",
    "keycloak-url",
  ]);
  const email = event.userName.toLowerCase();
  switch (event.triggerSource) {
    case "UserMigration_Authentication": {
      const { userExists, userId } = await authenticateKeycloakUser(
        parameters,
        email,
        event.request.password,
      );
      if (userId) {
        event.response.userAttributes = {
          "custom:uuid": userId,
        };
      }
      if (userExists) {
        event.response.userAttributes = {
          email,
          email_verified: "true",
        };
        event.response.finalUserStatus = "CONFIRMED";
        event.response.messageAction = "SUPPRESS";
      }
      break;
    }
    case "UserMigration_ForgotPassword": {
      const { userExists, userId } = await checkKeycloakUserExists(
        parameters,
        email,
      );
      if (userId) {
        event.response.userAttributes = {
          "custom:uuid": userId,
        };
      }
      if (userExists) {
        event.response.userAttributes = {
          email,
          email_verified: "true",
        };
        event.response.messageAction = "SUPPRESS";
      }
      break;
    }
  }
  return event;
};
