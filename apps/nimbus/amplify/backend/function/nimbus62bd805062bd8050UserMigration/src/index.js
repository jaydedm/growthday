/* Amplify Params - DO NOT EDIT
	ENV
	REGION
Amplify Params - DO NOT EDIT */

const axios = require("axios");
const aws = require('aws-sdk');


let config = {};

/**
 * Asynchronously retrieves Keycloak configuration parameters from AWS SSM Parameter Store.
 * It populates the global `config` object with Keycloak-related configurations such as client IDs, secrets, realm, and URL.
 */
async function getKeycloakConfig() {
  const { Parameters } = await (new aws.SSM())
    .getParameters({
      Names: ["keycloak_client_id","keycloak_admin_client_secret","keycloak_admin_client_id","keycloak_client_secret","keycloak_realm","keycloak_url"].map(secretName => process.env[secretName]),
      WithDecryption: true,
    })
    .promise();

  Parameters.forEach((param) => {
    const name = param.Name.split("UserMigration_")[1];
    config[name] = param.Value;
  });
}

/**
 * Decodes a JWT token to extract its payload.
 *
 * @param {string|null} [token] - The JWT token to be decoded. If not provided, the function returns `null`.
 * @returns {Object|null} The decoded payload of the JWT token as a JSON object, or `null` if the token is not provided or an error occurs during decoding.
 */
function decodeJWT(token) {
  try {
    if (token) {
      const base64String = token.split(".")[1];
      return JSON.parse(Buffer.from(base64String, "base64").toString("ascii"));
    }
  } catch (error) {
    console.error("Decoding JWT token failed:", error);
  }
  return null;
}

/**
 * Authenticates a user with Keycloak using the username and password, returning the user's UUID if successful.
 *
 * @param {string} username - The username of the user to authenticate.
 * @param {string} password - The password of the user to authenticate.
 * @returns {Promise<string|null>} A promise that resolves to the user's UUID as a string if auth is successful, or `null` if auth fails.
 */
async function authenticateKeycloakUser(username, password) {
  const tokenEndpoint = `${config.keycloak_url}/realms/${config.keycloak_realm}/protocol/openid-connect/token`;
  try {
    const response = await axios.post(
      tokenEndpoint,
      new URLSearchParams({
        client_id: config.keycloak_client_id || "",
        client_secret: config.keycloak_client_secret || "",
        username,
        password,
        grant_type: "password",
      })
    );
    if (response.data?.access_token) {
      const jwt = decodeJWT(response.data.access_token);
      return jwt?.userId || null;
    }
  } catch (error) {
    console.error("Keycloak authentication failed:", error);
  }
  return null;
}

/**
 * Obtains an admin token from Keycloak using client credentials.
 *
 * @returns {Promise<string>} A promise that resolves to the Keycloak admin access token as a string.
 * @throws {Error} An error if obtaining the admin token fails.
 */
async function getKeycloakAdminToken() {
  const tokenEndpoint = `${config.keycloak_url}/realms/${config.keycloak_realm}/protocol/openid-connect/token`;
  try {
    const response = await axios.post(
      tokenEndpoint,
      new URLSearchParams({
        client_id: config.keycloak_admin_client_id || "",
        client_secret: config.keycloak_admin_client_secret || "",
        grant_type: "client_credentials",
      })
    );
    return response.data.access_token;
  } catch (error) {
    console.error("Error obtaining Keycloak admin token:", error);
    throw new Error("Failed to obtain Keycloak admin token");
  }
}

/**
 * Checks if a Keycloak user exists based on their email address.
 *
 * @param {string} email - The email address of the user to check.
 * @returns {Promise<string|null>} A promise that resolves to the user's UUID as a string if the user exists, or `null` if the user does not exist.
 */
async function checkKeycloakUserExists(email) {
  const adminToken = await getKeycloakAdminToken();
  const usersEndpoint = `${config.keycloak_url}/admin/realms/${config.keycloak_realm}/users`;
  try {
    const response = await axios.get(usersEndpoint, {
      headers: { Authorization: `Bearer ${adminToken}` },
      params: { email },
    });
    const user = response.data?.[0];
    if (user) {
      return user.attributes?.userId?.[0] || null;
    }
  } catch (error) {
    console.error("Keycloak user lookup failed:", error);
  }
  return null;
}

/**
 * @typedef {import("aws-lambda").UserMigrationTriggerEvent} UserMigrationTriggerEvent
 */

/**
 * AWS Lambda handler for user migration triggers, supporting user authentication and password reset flows with Keycloak.
 *
 * @param {UserMigrationTriggerEvent} event - The AWS Lambda `UserMigrationTriggerEvent` object.
 * @returns {Promise<UserMigrationTriggerEvent>} The modified event object based on the outcome of the user migration handling.
 */
exports.handler = async (event) => {
  await getKeycloakConfig();
  const email = event.userName.toLowerCase();
  switch (event.triggerSource) {
    case "UserMigration_Authentication": {
      const userId = await authenticateKeycloakUser(email, event.request.password);
      if (userId) {
        event.response.userAttributes = {
          email,
          email_verified: "true",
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
          email_verified: "true",
          "custom:uuid": userId,
        };
        event.response.messageAction = "SUPPRESS";
      }
      break;
    }
  }
  return event;
};

