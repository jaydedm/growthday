const axios = require("axios");

const {
  keycloakClientId,
  keycloakAdminClientSecret,
  keycloakAdminClientId,
  keycloakClientSecret,
  keycloakRealm,
  keycloakUrl,
} = process.env;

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
 * @returns {Promise<{userId:string|null,userExists:boolean}>} A promise that resolves to the user's UUID as a string if auth is successful, or `null` if auth fails.
 */
async function authenticateKeycloakUser(username, password) {
  const tokenEndpoint = `${keycloakUrl}/realms/${keycloakRealm}/protocol/openid-connect/token`;
  try {
    const response = await axios.post(
      tokenEndpoint,
      new URLSearchParams({
        client_id: keycloakClientId || "",
        client_secret: keycloakClientSecret || "",
        username,
        password,
        grant_type: "password",
      }),
    );
    let userId = null;
    if (response.data?.access_token) {
      const jwt = decodeJWT(response.data.access_token);
      userId = jwt?.userId || null;
    }
    return {
      userId,
      userExists: !!response.data?.access_token,
    };
  } catch (error) {
    console.error("Keycloak authentication failed:", error);
  }
  return {
    userId: null,
    userExists: false,
  };
}

/**
 * Obtains an admin token from Keycloak using client credentials.
 *
 * @returns {Promise<string>} A promise that resolves to the Keycloak admin access token as a string.
 * @throws {Error} An error if obtaining the admin token fails.
 */
async function getKeycloakAdminToken() {
  const tokenEndpoint = `${keycloakUrl}/realms/${keycloakRealm}/protocol/openid-connect/token`;
  try {
    const response = await axios.post(
      tokenEndpoint,
      new URLSearchParams({
        client_id: keycloakAdminClientId || "",
        client_secret: keycloakAdminClientSecret || "",
        grant_type: "client_credentials",
      }),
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
 * @returns {Promise<{userId:string|null,userExists:boolean}>} A promise that resolves to the user's UUID as a string if the user exists, or `null` if the user does not exist.
 */
async function checkKeycloakUserExists(email) {
  const adminToken = await getKeycloakAdminToken();
  const usersEndpoint = `${keycloakUrl}/admin/realms/${keycloakRealm}/users`;
  try {
    const response = await axios.get(usersEndpoint, {
      headers: { Authorization: `Bearer ${adminToken}` },
      params: { email },
    });
    const user = response.data?.[0];
    let userId = null;
    if (user) {
      userId = user.attributes?.userId?.[0] || null;
    }
    return {
      userId,
      userExists: !!user,
    };
  } catch (error) {
    console.error("Keycloak user lookup failed:", error);
  }
  return {
    userId: null,
    userExists: false,
  };
}

module.exports = {
  authenticateKeycloakUser,
  checkKeycloakUserExists,
};
