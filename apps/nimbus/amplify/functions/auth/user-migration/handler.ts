import { LogLevel } from "@aws-lambda-powertools/logger/types";
import { UserMigrationTriggerHandler } from "aws-lambda";
import { env } from "$amplify/env/post-authentication";
import { Logger } from "@aws-lambda-powertools/logger";
import {
  authenticateKeycloakUser,
  checkKeycloakUserExists
} from "../../utils/keycloak";

const logger = new Logger({
  serviceName: "UserMigrationTrigger",
  logLevel: env.LOG_LEVEL as LogLevel
});

export const handler: UserMigrationTriggerHandler = async (event) => {
  logger.info("Processing new user migration event", {
    username: event.userName,
    source: event.triggerSource
  });
  logger.debug("Event details:", { event });

  const { userName } = event;

  switch (event.triggerSource) {
    case "UserMigration_Authentication": {
      logger.info("Handling UserMigration_Authentication for user", {
        userName
      });
      try {
        const { userExists, userId } = await authenticateKeycloakUser(
          userName,
          event.request.password
        );
        logger.debug("authenticateKeycloakUser result:", {
          userExists,
          userId
        });

        if (userId) {
          logger.info("User ID found, setting custom:uuid attribute", {
            userId
          });
          event.response.userAttributes = {
            "custom:uuid": userId
          };
        }

        if (userExists) {
          logger.info(
            "User exists in Keycloak, setting user attributes for confirmed user",
            { userName }
          );
          event.response.userAttributes = {
            email: userName,
            email_verified: "true"
          };
          event.response.finalUserStatus = "CONFIRMED";
          event.response.messageAction = "SUPPRESS";
        }
      } catch (error: any) {
        logger.error("Error in authenticateKeycloakUser", {
          errorMessage: error.message,
          errorStack: error.stack,
          userName
        });
        throw error;
      }
      break;
    }
    case "UserMigration_ForgotPassword": {
      logger.info("Handling UserMigration_ForgotPassword for user", {
        userName
      });
      try {
        const { userExists, userId } = await checkKeycloakUserExists(userName);
        logger.debug("checkKeycloakUserExists result:", {
          userExists,
          userId
        });

        if (userId) {
          logger.info("User ID found, setting custom:uuid attribute", {
            userId
          });
          event.response.userAttributes = {
            "custom:uuid": userId
          };
        }

        if (userExists) {
          logger.info("User exists in Keycloak, setting user attributes", {
            userName
          });
          event.response.userAttributes = {
            email: userName,
            email_verified: "true"
          };
          event.response.messageAction = "SUPPRESS";
        }
      } catch (error: any) {
        logger.error("Error in checkKeycloakUserExists", {
          errorMessage: error.message,
          errorStack: error.stack,
          userName
        });
        throw error;
      }
      break;
    }
  }

  logger.info("User migration event processed", { userName });
  return event;
};
