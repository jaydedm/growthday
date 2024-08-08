import { Amplify } from 'aws-amplify';

const {
  AWS_REGION = '',
  AWS_ACCESS_KEY_ID = '',
  AWS_SECRET_ACCESS_KEY = '',
  AWS_SESSION_TOKEN = ''
} = process.env;

export function configureAmplify(endpoint: string) {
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
}
