/* Amplify Params - DO NOT EDIT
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
      const userId = await authenticateKeycloakUser(
        email,
        event.request.password,
      );
      if (userId) {
        event.response.userAttributes = {
          email,
          "custom:uuid": userId,
        };
        event.response.finalUserStatus = "CONFIRMED";
        event.response.messageAction = "SUPPRESS";
      }
      break;
    }
    case "UserMigration_ForgotPassword": {
      const userId = await checkKeycloakUserExists(email);
      if (userId) {
        event.response.userAttributes = {
          email,
          "custom:uuid": userId,
        };
        event.response.messageAction = "SUPPRESS";
      }
      break;
    }
  }
  return event;
};
