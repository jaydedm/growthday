'use server';

import { getAuthTokenServer } from '@/actions/get-auth-token-server';
import { User } from '@/types';
import { jwtDecode } from 'jwt-decode';
import omit from 'lodash-es/omit';

const jwtFields = [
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

export async function getCurrentUserServer() {
  const authTokenServer = await getAuthTokenServer();
  if (authTokenServer) {
    const decodedToken = jwtDecode(authTokenServer);
    return omit(decodedToken, ...jwtFields) as User;
  }
  return null;
}
