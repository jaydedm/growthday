import { UserMigrationTriggerHandler } from "aws-lambda";
import axios from "axios";

const {
  KEYCLOAK_URL,
  KEYCLOAK_REALM,
  KEYCLOAK_CLIENT_ID,
  KEYCLOAK_CLIENT_SECRET,
  KEYCLOAK_ADMIN_CLIENT_ID,
  KEYCLOAK_ADMIN_CLIENT_SECRET,
} = process.env;

/**
 * Decodes a JWT token to extract its payload.
 *
 * @param token - The JWT token to be decoded. Optional; if not provided, the function returns `null`.
 * @returns The decoded payload of the JWT token as a JSON object, or `null` if the token is not provided or an error occurs during decoding.
 */
export function decodeJWT(token?: string | null) {
  try {
    if (token) {
      console.log("decoding JWT token");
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
 * @param username - The username of the user to authenticate.
 * @param password - The password of the user to authenticate.
 * @returns A promise that resolves to the user's UUID as a string if auth is successful, or `null` if auth fails.
 */
export async function authenticateKeycloakUser(
  username: string,
  password: string,
) {
  const tokenEndpoint = `${KEYCLOAK_URL}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/token`;
  try {
    const response = await axios.post(
      tokenEndpoint,
      new URLSearchParams({
        client_id: KEYCLOAK_CLIENT_ID ?? "",
        client_secret: KEYCLOAK_CLIENT_SECRET ?? "",
        username,
        password,
        grant_type: "password",
      }),
    );
    if (response.data?.access_token) {
      const jwt = decodeJWT(response.data.access_token);
      return jwt?.userId as string; // User's uuid
    }
  } catch (error) {
    console.error("Keycloak authentication failed:", error);
  }
  return null;
}

/**
 * Obtains an admin token from Keycloak using client credentials.
 *
 * @returns A promise that resolves to the Keycloak admin access token as a string.
 * @throws An error if obtaining the admin token fails.
 */
export async function getKeycloakAdminToken() {
  const tokenEndpoint = `${KEYCLOAK_URL}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/token`;
  try {
    const response = await axios.post(
      tokenEndpoint,
      new URLSearchParams({
        client_id: KEYCLOAK_ADMIN_CLIENT_ID ?? "",
        client_secret: KEYCLOAK_ADMIN_CLIENT_SECRET ?? "",
        grant_type: "client_credentials",
      }),
    );
    return response.data.access_token as string;
  } catch (error) {
    console.error("Error obtaining Keycloak admin token:", error);
    throw new Error("Failed to obtain Keycloak admin token");
  }
}

/**
 * Checks if a Keycloak user exists based on their email address.
 *
 * @param email - The email address of the user to check.
 * @returns A promise that resolves to the user's UUID as a string if the user exists, or `null` if the user does not exist.
 */
export async function checkKeycloakUserExists(email: string) {
  const adminToken = await getKeycloakAdminToken();
  const usersEndpoint = `${KEYCLOAK_URL}/admin/realms/${KEYCLOAK_REALM}/users`;
  try {
    const response = await axios.get(usersEndpoint, {
      headers: { Authorization: `Bearer ${adminToken}` },
      params: { email },
    });
    const user = response.data?.[0];
    if (user) {
      return user.attributes?.userId?.[0] as string; // User's uuid
    }
  } catch (error) {
    console.error("Keycloak user lookup failed:", error);
  }
  return null;
}

/**
 * AWS Lambda handler for user migration triggers, supporting user authentication and password reset flows with Keycloak.
 *
 * @param event - The AWS Lambda `UserMigrationTriggerEvent` object.
 * @returns The modified event object based on the outcome of the user migration handling.
 */
export const handler: UserMigrationTriggerHandler = async (event) => {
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
