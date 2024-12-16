import {
  findUserByEmail,
  getUserAttributesObject
} from '../../../functions/utils/cognito';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';

const userPoolId = getEnvVarBySuffix(process.env, 'AUTH_USERPOOL_ID');

/**
 * Fetches user profile including email, name and user UUID form Cognito.
 */
export async function fetchUserProfileFromCognito(email: string) {
  let cognitoUser = await findUserByEmail({
    userPoolId,
    email
  });

  return cognitoUser
    ? mapUserAttributesToUserProfile(
        getUserAttributesObject(cognitoUser.Attributes)
      )
    : null;
}

export function mapUserAttributesToUserProfile(
  userAttributes: Record<string, string>
) {
  return {
    email: userAttributes.email,
    uuid: userAttributes['custom:uuid'],
    familyName: userAttributes.family_name,
    givenName: userAttributes.given_name,
    fullName: userAttributes.name,
    phoneNumber: userAttributes.phone_number
  };
}
