const axios = require("axios");

/**
 * Obtains an admin token from Keycloak using client credentials.
 *
 * @param {Record<string, string>} parameters - an object containing the fetched parameter values.
 * @returns {Promise<string>} A promise that resolves to the Keycloak admin access token as a string.
 * @throws {Error} An error if obtaining the admin token fails.
 */
async function getKeycloakAdminToken(parameters) {
  const tokenEndpoint = `${parameters["keycloak-url"]}/realms/${parameters["keycloak-realm"]}/protocol/openid-connect/token`;
  try {
    const response = await axios.post(
      tokenEndpoint,
      new URLSearchParams({
        client_id: parameters["keycloak-admin-client-id"],
        client_secret: parameters["keycloak-admin-client-secret"],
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
 * @param {Record<string, string>} parameters - an object containing the fetched parameter values.
 * @param {string} email - The email address of the user to check.
 * @returns {Promise<{userId:string|null,userExists:boolean}>} A promise that resolves to the user's UUID as a string if the user exists, or `null` if the user does not exist.
 */
async function checkKeycloakUserExists(parameters, email) {
  const adminToken = await getKeycloakAdminToken(parameters);
  const usersEndpoint = `${parameters["keycloak-url"]}/admin/realms/${parameters["keycloak-realm"]}/users`;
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
  checkKeycloakUserExists,
};
