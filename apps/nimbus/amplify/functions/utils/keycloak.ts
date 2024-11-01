import { getParametersByName } from '@aws-lambda-powertools/parameters/ssm';
import axios from 'axios';
import { parametersPathToKey } from '../../utils/parameters-path-to-key';

export type KeycloakParameters = {
  'keycloak-url': string;
  'keycloak-realm': string;
  'keycloak-client-id': string;
  'keycloak-client-secret': string;
  'keycloak-admin-client-id': string;
  'keycloak-admin-client-secret': string;
};

let keycloakParameters: KeycloakParameters;

async function getKeycloakParameters() {
  if (!keycloakParameters) {
    const result = await getParametersByName({
      '/amplify/nimbus/function/prod/keycloak-admin-client-id': {
        decrypt: true
      },
      '/amplify/nimbus/function/prod/keycloak-admin-client-secret': {
        decrypt: true
      },
      '/amplify/nimbus/function/prod/keycloak-client-id': { decrypt: true },
      '/amplify/nimbus/function/prod/keycloak-client-secret': { decrypt: true },
      '/amplify/nimbus/function/prod/keycloak-realm': { decrypt: true },
      '/amplify/nimbus/function/prod/keycloak-url': { decrypt: true }
    });
    keycloakParameters = parametersPathToKey<KeycloakParameters>(result);
  }

  return keycloakParameters;
}

/**
 * Decodes a JWT token to extract its payload.
 *
 * @param token - The JWT token to be decoded.
 * @returns The decoded payload of the JWT token as a JSON object.
 */
function decodeJWT(token: string) {
  const base64String = token.split('.')[1];
  return JSON.parse(Buffer.from(base64String, 'base64').toString('ascii'));
}

/**
 * Authenticates a user with Keycloak using the username and password, returning the user's UUID if successful.
 *
 * @param username - The username of the user to authenticate.
 * @param password - The password of the user to authenticate.
 * @returns A promise that resolves to an object containing the user's UUID as a string if auth is successful, or `null` if auth fails, and a boolean indicating if the user exists.
 */
export async function authenticateKeycloakUser(
  username: string,
  password: string
): Promise<{
  userId: string | null;
  name: string;
  firstName: string;
  lastName: string;
  userExists: boolean;
}> {
  const parameters = await getKeycloakParameters();
  const tokenEndpoint = `${parameters['keycloak-url']}/realms/${parameters['keycloak-realm']}/protocol/openid-connect/token`;
  const response = await axios.post(
    tokenEndpoint,
    new URLSearchParams({
      client_id: parameters['keycloak-client-id'],
      client_secret: parameters['keycloak-client-secret'],
      username,
      password,
      grant_type: 'password'
    })
  );
  let userId = null;
  let name = '';
  let firstName = '';
  let lastName = '';
  if (response.data?.access_token) {
    const jwt = decodeJWT(response.data.access_token);
    if (jwt) {
      userId = jwt.userId || null;
      name = jwt.name || '';
      firstName = jwt.given_name || '';
      lastName = jwt.family_name || '';

      if (!name && (firstName || lastName)) {
        name = [firstName, lastName].join(' ').trim();
      }
    }
  }
  return {
    userId,
    name,
    firstName,
    lastName,
    userExists: !!response.data?.access_token
  };
}

/**
 * Obtains an admin token from Keycloak using client credentials.
 *
 * @returns A promise that resolves to the Keycloak admin access token as a string.
 */
export async function getKeycloakAdminToken(): Promise<string> {
  const parameters = await getKeycloakParameters();
  const tokenEndpoint = `${parameters['keycloak-url']}/realms/${parameters['keycloak-realm']}/protocol/openid-connect/token`;
  const response = await axios.post(
    tokenEndpoint,
    new URLSearchParams({
      client_id: parameters['keycloak-admin-client-id'],
      client_secret: parameters['keycloak-admin-client-secret'],
      grant_type: 'client_credentials'
    })
  );
  return response.data.access_token;
}

/**
 * Checks if a Keycloak user exists based on their email address.
 *
 * @param email - The email address of the user to check.
 * @returns A promise that resolves to an object containing the user's UUID as a string if the user exists, or `null` if the user does not exist, and a boolean indicating if the user exists.
 */
export async function checkKeycloakUserExists(email: string): Promise<{
  userId: string | null;
  name: string;
  firstName: string;
  lastName: string;
  userExists: boolean;
}> {
  const parameters = await getKeycloakParameters();
  const adminToken = await getKeycloakAdminToken();
  const usersEndpoint = `${parameters['keycloak-url']}/admin/realms/${parameters['keycloak-realm']}/users`;
  const response = await axios.get(usersEndpoint, {
    headers: { Authorization: `Bearer ${adminToken}` },
    params: { email }
  });
  const user = response.data?.[0];
  let userId = null;
  let name = '';
  let firstName = '';
  let lastName = '';
  if (user) {
    userId = user.attributes?.userId?.[0] || null;
    name = user.name || '';
    firstName = user.firstName || '';
    lastName = user.lastName || '';

    if (!name && (firstName || lastName)) {
      name = [firstName, lastName].join(' ').trim();
    }
  }
  return {
    userId,
    name,
    firstName,
    lastName,
    userExists: !!user
  };
}
