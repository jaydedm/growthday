/* Amplify Params - DO NOT EDIT
	AUTH_NIMBUS62BD805062BD8050_USERPOOLID
	ENV
	REGION
Amplify Params - DO NOT EDIT */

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
  const email = event.userName.toLowerCase();
  switch (event.triggerSource) {
    case "UserMigration_Authentication": {
      const { userExists, userId } = await authenticateKeycloakUser(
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
        };
        event.response.finalUserStatus = "CONFIRMED";
        event.response.messageAction = "SUPPRESS";
      }
      break;
    }
    case "UserMigration_ForgotPassword": {
      const { userExists, userId } = await checkKeycloakUserExists(email);
      if (userId) {
        event.response.userAttributes = {
          "custom:uuid": userId,
        };
      }
      if (userExists) {
        event.response.userAttributes = {
          email,
        };
        event.response.messageAction = "SUPPRESS";
      }
      break;
    }
  }
  return event;
};
