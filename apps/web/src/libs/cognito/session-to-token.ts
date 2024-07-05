import { User } from '@/types';
import { JWT } from '@auth/core/jwt';
import { CognitoUserSession } from 'amazon-cognito-identity-js';
import omit from 'lodash-es/omit';

export const jwtFields = [
  'aud',
  'exp',
  'iat',
  'jti',
  'iss',
  'origin_jti',
  'event_id',
  'token_use',
  'auth_time',
];

export const tokenFields = [
  'accessToken',
  'refreshToken',
  'idToken',
  'expiresAt',
  'error',
];

export function sessionToToken(session: CognitoUserSession): JWT & User {
  const accessToken = session.getAccessToken();
  const refreshToken = session.getRefreshToken();
  const idToken = session.getIdToken();
  const user = omit(idToken.payload, ...jwtFields) as User;
  user.id = user.sub;

  return {
    ...user,
    accessToken: accessToken.getJwtToken(),
    refreshToken: refreshToken.getToken(),
    idToken: idToken.getJwtToken(),
    expiresAt: accessToken.getExpiration(),
  };
}
