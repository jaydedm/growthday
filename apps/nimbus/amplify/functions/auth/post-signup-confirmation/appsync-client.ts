import { Amplify } from 'aws-amplify';
import { generateClient } from 'aws-amplify/api';
import type { Schema } from '../../../data/resource';
// @ts-ignore
import { env } from '$amplify/env/post-signup-confirmation';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';

const endpoint = getEnvVarBySuffix(env, 'DATA_GRAPHQL_ENDPOINT');

// Environment variables extracted from process
// Since lambda is created outside the scope of amplify backend,
// typings for external environment variables is not available
const {
  AWS_REGION = '',
  AWS_ACCESS_KEY_ID = '',
  AWS_SECRET_ACCESS_KEY = '',
  AWS_SESSION_TOKEN = ''
} = process.env;

// Set up amplify client inside lambda
Amplify.configure(
  {
    API: {
      GraphQL: {
        endpoint,
        region: AWS_REGION,
        defaultAuthMode: 'iam'
      }
    }
  },
  {
    Auth: {
      credentialsProvider: {
        getCredentialsAndIdentityId: async () => ({
          credentials: {
            accessKeyId: AWS_ACCESS_KEY_ID,
            secretAccessKey: AWS_SECRET_ACCESS_KEY,
            sessionToken: AWS_SESSION_TOKEN
          }
        }),
        clearCredentialsAndIdentityId: () => {
          /* noop */
        }
      }
    }
  }
);

// Set up appsync client for the lambda
export const appsyncClient = generateClient<Schema>({
  authMode: 'iam'
});
