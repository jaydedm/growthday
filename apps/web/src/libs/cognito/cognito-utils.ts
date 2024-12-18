import outputs from '@/__generated__/amplify_outputs.json';
import { AuthFlowType } from '@aws-sdk/client-cognito-identity-provider';
import {
  CognitoUser,
  CognitoUserPool,
  ICognitoUserData,
  ICognitoUserPoolData
} from 'amazon-cognito-identity-js';

export function getCognitoPool() {
  const poolData: ICognitoUserPoolData = {
    UserPoolId: outputs.auth.user_pool_id,
    ClientId: outputs.auth.user_pool_client_id
  };
  return new CognitoUserPool(poolData);
}

export function getCognitoUser(
  email: string,
  authFlowType: AuthFlowType = AuthFlowType.USER_PASSWORD_AUTH
) {
  const userPool = getCognitoPool();

  const userData: ICognitoUserData = {
    Username: email,
    Pool: userPool
  };
  const cognitoUser = new CognitoUser(userData);

  cognitoUser.setAuthenticationFlowType(authFlowType);

  return cognitoUser;
}
