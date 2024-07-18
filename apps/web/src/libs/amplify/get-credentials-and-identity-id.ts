import { CredentialsAndIdentityId } from '@aws-amplify/core';
import outputs from '@/__generated__/amplify_outputs.json';
import { GetCredentialsOptions } from '@aws-amplify/core';
import { CognitoIdentity } from '@aws-sdk/client-cognito-identity';

const cognitoIdentity = new CognitoIdentity({
  region: outputs.auth.aws_region
});

export async function getCredentialsAndIdentityId({
  tokens
}: GetCredentialsOptions): Promise<CredentialsAndIdentityId | undefined> {
  const idToken = tokens?.idToken;
  const domain = `cognito-idp.${outputs.auth.aws_region}.amazonaws.com/${outputs.auth.user_pool_id}`;

  const { IdentityId } = await cognitoIdentity.getId({
    IdentityPoolId: outputs.auth.identity_pool_id,
    ...(idToken ? { Logins: { [domain]: idToken.toString() } } : {})
  });

  const { Credentials } = await cognitoIdentity.getCredentialsForIdentity({
    IdentityId,
    ...(idToken ? { Logins: { [domain]: idToken.toString() } } : {})
  });

  if (!Credentials?.AccessKeyId || !Credentials?.SecretKey) return undefined;

  return {
    credentials: {
      accessKeyId: Credentials.AccessKeyId,
      secretAccessKey: Credentials.SecretKey,
      sessionToken: Credentials.SessionToken,
      expiration: Credentials.Expiration
    },
    identityId: IdentityId
  };
}
