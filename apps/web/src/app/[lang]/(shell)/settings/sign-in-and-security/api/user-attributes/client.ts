import { CognitoIdentityProviderClient } from '@aws-sdk/client-cognito-identity-provider';
import outputs from '@/__generated__/amplify_outputs.json';

/**
 * Creates and exports an instance of CognitoIdentityProviderClient
 * configured with the AWS region obtained from amplify_outputs.json.
 */
export const cognitoClient = new CognitoIdentityProviderClient({
  region: outputs.auth.aws_region,
});
