import { Amplify } from 'aws-amplify';
import {
  signUp as amplifySignUp,
  signIn as amplifySignIn,
  signOut as amplifySignOut,
  deleteUser as deleteAmplifyUser,
  getCurrentUser as getCurrentAmplifyUser,
} from 'aws-amplify/auth';
import config from '@/amplifyconfiguration.json';
import Chance from 'chance';
import { v4 as uuidV4 } from 'uuid';

Amplify.configure(config);

const chance = new Chance();
const password = 'Te$t1234';

export async function signUp() {
  const email = chance.email({ domain: 'mailinator.com' });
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

export async function getCurrentUser() {
  try {
    const { username, userId, signInDetails } = await getCurrentAmplifyUser();
    return { username, userId, signInDetails };
  } catch (e) {
    console.log(e);
    return null;
  }
}
