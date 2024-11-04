import { fromNodeProviderChain } from '@aws-sdk/credential-providers';
import { Amplify } from 'aws-amplify';
import { signUp as amplifySignUp } from 'aws-amplify/auth';
import outputs from '@/__generated__/amplify_outputs.json';
import { randomBytes } from 'crypto';
import { Request } from 'playwright-core';
import { v4 as uuidV4 } from 'uuid';
import {
  CognitoIdentityProviderClient,
  ListUsersCommand,
  AdminDeleteUserCommand
} from '@aws-sdk/client-cognito-identity-provider';
import { AWS_REGION } from '../../tools/aws-env';

const userPoolId = outputs.auth.user_pool_id;

// Pull up credentials from node chain
const credentials = fromNodeProviderChain();

// Setup amplify configuration with IAM access
outputs.data.default_authorization_type = 'iam';
Amplify.configure(outputs, {
  Auth: {
    credentialsProvider: {
      getCredentialsAndIdentityId: async () => ({
        credentials: await credentials()
      }),
      clearCredentialsAndIdentityId: () => {
        /* noop */
      }
    }
  }
});

// Create Cognito client to run admin commands
const cognitoClient = new CognitoIdentityProviderClient({
  credentials,
  region: AWS_REGION
});

export type UserAccount = {
  email: string;
  password: string;
};

/**
 * Generates a random user account with a unique email address.
 *
 * @returns A `UserAccount` object containing the generated email and password.
 */
export function generateRandomUserAccount(): UserAccount {
  return {
    email: `user${randomBytes(4).toString('hex')}@mailinator.com`,
    password: 'Te$t1234'
  };
}

/**
 * Signs up a new user using AWS Amplify and returns the account information.
 *
 * The function also allows specifying custom email and password inputs. If these are not provided,
 * a random email and default password will be used.
 *
 * @param inputEmail - (Optional) Custom email address for the user.
 * @param inputPassword - (Optional) Custom password for the user.
 * @returns A promise that resolves to a `UserAccount` containing the email and password used for signup.
 */
export async function signUp(
  inputEmail?: string,
  inputPassword?: string
): Promise<UserAccount> {
  const account = generateRandomUserAccount();
  const email = inputEmail || account.email;
  const password = inputPassword || account.password;
  try {
    await amplifySignUp({
      username: email,
      password,
      options: {
        autoSignIn: false,
        userAttributes: {
          email,
          zoneinfo: 'America/New_York',
          locale: 'en',
          'custom:uuid': uuidV4(),
          'custom:profile_completed': 'true'
        },
        validationData: {},
        clientMetadata: {
          bypassCaptcha: 'true'
        }
      }
    });
  } catch (e) {
    console.log(e);
  }

  return {
    email,
    password
  };
}

/**
 * Deletes a user from AWS Cognito using their email address.
 *
 * This function searches for the user by email in the specified Cognito User Pool
 * and deletes the user if found.
 *
 * @param email - The email address of the user to delete.
 * @returns A promise that resolves when the user is deleted, or logs an error if the user is not found or cannot be deleted.
 */
export async function deleteUser(email?: string | null) {
  if (!email) {
    console.log('No email provided for deleting user');
    return;
  }

  let userId: string | undefined;
  try {
    console.log(`Finding user in cognito by email: ${email}`);
    const { Users } = await cognitoClient.send(
      new ListUsersCommand({
        UserPoolId: userPoolId,
        Filter: `email = "${email}"`,
        Limit: 1
      })
    );
    userId = Users?.[0]?.Username;
  } catch (e) {
    console.log(e);
  }
  if (userId) {
    // TODO: Dynamo data clear for testing user, to be worked on later
    // try {
    //   console.log('Deleting user data from dynamodb');
    //   await clearDatabase(
    //     [
    //       ['ChallengeProgress', ['id']],
    //       ['Message', ['id']],
    //       ['Checklist', ['owner', 'date']],
    //       ['ChecklistItem', ['id']],
    //       ['Comment', ['id']],
    //       ['GrowthCoinTransaction', ['id']],
    //       ['GrowthCoinTransaction', ['id']],
    //       ['Journal', ['id']],
    //       ['DailyLifescore', ['id']],
    //       ['MonthlyLifescore', ['id']],
    //       ['Note', ['id']],
    //       ['RecentlyPlayed', ['id']],
    //       ['EntityLike', ['id']],
    //       ['CommentLike', ['id']],
    //       ['ActiveViewSession', ['id']],
    //       ['EventRSVP', ['owner', 'entityId']],
    //       ['UserProfile', ['owner']]
    //     ],
    //     userId
    //   );
    // } catch (e) {
    //   console.log(e);
    // }
    try {
      console.log('Deleting user from cognito');
      await cognitoClient.send(
        new AdminDeleteUserCommand({ UserPoolId: userPoolId, Username: userId })
      );
    } catch (e) {
      console.log(e);
    }
  }
}

/**
 * Checks if a given request is a signup request to the AWS Cognito service.
 *
 * This function identifies requests that match the AWS Cognito SignUp target based on URL, headers, and method.
 *
 * @param request - The `Request` object to check.
 * @returns `true` if the request is a signup request, otherwise `false`.
 */
export function isSignupRequest(request: Request) {
  return (
    request.url().startsWith('https://cognito-idp.us-east-1.amazonaws.com') &&
    request.headers()['x-amz-target'] ===
      'AWSCognitoIdentityProviderService.SignUp' &&
    request.method() === 'POST'
  );
}
