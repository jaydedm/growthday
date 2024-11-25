import outputs from '@/__generated__/amplify_outputs.json';
import { AuthFlowType } from '@aws-sdk/client-cognito-identity-provider';
import {
  CognitoUser,
  CognitoUserPool,
  ICognitoUserData,
  ICognitoUserPoolData
} from 'amazon-cognito-identity-js';

export function getCognitoUser(
  username: string,
  authFlowType: AuthFlowType = AuthFlowType.USER_PASSWORD_AUTH
) {
  const poolData: ICognitoUserPoolData = {
    UserPoolId: outputs.auth.user_pool_id,
    ClientId: outputs.auth.user_pool_client_id
  };
  const userPool = new CognitoUserPool(poolData);

  const userData: ICognitoUserData = {
    Username: username,
    Pool: userPool
  };
  const cognitoUser = new CognitoUser(userData);

  cognitoUser.setAuthenticationFlowType(authFlowType);

  return cognitoUser;
}
