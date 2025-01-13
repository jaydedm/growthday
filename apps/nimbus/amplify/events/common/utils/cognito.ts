import { UserProfile } from '../types/types-cognito';
import { v4 as uuidV4 } from 'uuid';
import { splitName } from '../../functions/revenue-cat-braze-events/utils';
import { createUser } from '../../../functions/utils/cognito';
import { upsertUserProfile } from '../../../functions/auth/utils';
import { appsyncClient } from '../../../functions/utils/appsync-client';
import { logger } from '../../functions/kajabi-stripe-webhook-events/handler';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';

const userPoolId = getEnvVarBySuffix(process.env, 'AUTH_USERPOOL_ID');

/**
 * Creates a new user in Cognito and AppSync with profile data
 * - Generates UUID and splits full name into first/last
 * - Creates user in Cognito with custom attributes
 * - Returns standardized user profile object
 */
export async function createCognitoUser(
  email: string,
  fullName: string
): Promise<{ userProfile: UserProfile; username: string }> {
  const uuid = uuidV4();
  const name = splitName(fullName);
  const familyName = name?.lastName ?? '';
  const givenName = name?.firstName ?? '';

  const newUser = await createUser(
    {
      email,
      userPoolId: userPoolId
    },
    {
      family_name: familyName,
      given_name: givenName,
      name: fullName,
      'custom:uuid': uuid
    }
  );

  if (!newUser?.Username) {
    throw new Error('Failed to create user');
  }

  const username = newUser.Username;

  await upsertUserProfile(
    username,
    { displayName: fullName },
    appsyncClient,
    logger
  );

  const userProfile = {
    email: email,
    uuid: uuid,
    familyName: familyName,
    givenName: givenName,
    fullName: `${givenName || ''} ${familyName || ''}`.trim(),
    phoneNumber: ''
  } as UserProfile;

  return {
    userProfile,
    username
  };
}
