import { Amplify } from 'aws-amplify';
import {
  signUp as amplifySignUp,
  signIn as amplifySignIn,
  signOut as amplifySignOut,
  deleteUser as deleteAmplifyUser,
  getCurrentUser as getCurrentAmplifyUser,
} from 'aws-amplify/auth';
import outputs from '@/__generated__/amplify_outputs.json';
import Chance from 'chance';
import { Request } from 'playwright-core';
import { v4 as uuidV4 } from 'uuid';

Amplify.configure(outputs);

const chance = new Chance();

export async function signUp(inputEmail?: string, inputPassword?: string) {
  const email =
    inputEmail || chance.email({ domain: 'mailinator.com', length: 8 });
  const password = inputPassword || 'Te$t1234';
  try {
    const { userId } = await amplifySignUp({
      username: email,
      password,
      options: {
        autoSignIn: true,
        userAttributes: {
          email,
          zoneinfo: 'America/New_York',
          locale: 'en-US',
          'custom:uuid': uuidV4(),
        },
        validationData: {},
        clientMetadata: {
          bypassCaptcha: 'true',
        },
      },
    });
    await amplifySignIn({ username: email, password });
    return {
      email,
      password,
      userId,
    };
  } catch (e) {
    console.log(e);
    return {
      email,
      password,
      userId: '',
    };
  }
}

export async function signOut() {
  try {
    await amplifySignOut();
  } catch (e) {
    console.log(e);
  }
}

export async function deleteUser() {
  try {
    await deleteAmplifyUser();
  } catch (e) {
    console.log(e);
  }
}

export async function signIn(email: string, password: string) {
  try {
    await amplifySignIn({
      username: email,
      password,
      options: {
        authFlowType: 'USER_PASSWORD_AUTH',
      },
    });
  } catch (e) {
    console.log(e);
  }
}

export async function getCurrentUser() {
  try {
    const { username, userId, signInDetails } = await getCurrentAmplifyUser();
    return { username, userId, signInDetails };
  } catch (e) {
    console.log(e);
    return null;
  }
}

export function isSignupRequest(request: Request) {
  return (
    request.url().startsWith('https://cognito-idp.us-east-1.amazonaws.com') &&
    request.headers()['x-amz-target'] ===
      'AWSCognitoIdentityProviderService.SignUp' &&
    request.method() === 'POST'
  );
}
