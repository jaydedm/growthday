'use server';

import { runWithAmplify } from '@/utils/run-with-amplify';
import { ConsoleLogger } from '@aws-amplify/core';
import { fetchAuthSession } from 'aws-amplify/auth/server';
import { cookies } from 'next/headers';
import { jwtDecode } from 'jwt-decode';
import outputs from '@/__generated__/amplify_outputs.json';

const logger = new ConsoleLogger('[getAuthTokenServer]', 'INFO');

export async function getAuthTokenServer() {
  try {
    const cookieStore = cookies();
    let idToken = cookieStore
      .getAll()
      .filter(
        (cookie) =>
          cookie.name.startsWith(
            `CognitoIdentityServiceProvider.${outputs.auth.user_pool_client_id}`
          ) && cookie.name.endsWith('idToken')
      )?.[0]?.value;

    if (!idToken) {
      logger.warn('no token found, user not logged in');
      return null;
    }

    const parsedToken = jwtDecode(idToken);

    const isExpired =
      parsedToken.exp && parsedToken.exp * 1000 <= new Date().valueOf();

    if (isExpired) {
      logger.debug('token expired, refreshing');
      const authSession = await runWithAmplify((contextSpec) =>
        fetchAuthSession(contextSpec, { forceRefresh: true })
      );

      logger.debug('authSession', authSession);

      if (!authSession.tokens?.idToken) {
        logger.warn('no token found after refresh');
        return null;
      }

      idToken = authSession.tokens.idToken.toString();
    }

    logger.debug('token found, user is logged in');
    return idToken;
  } catch (error: any) {
    logger.error('error', error.message);
    return null;
  }
}
