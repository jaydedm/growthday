'use server';

import outputs from '@/__generated__/amplify_outputs.json';
import { runWithAmplifyServerContext } from '@/utils/run-with-amplify';
import { NextServer } from '@aws-amplify/adapter-nextjs';
import { ConsoleLogger } from '@aws-amplify/core';

import { fetchAuthSession } from 'aws-amplify/auth/server';
import { jwtDecode } from 'jwt-decode';
import { ReadonlyRequestCookies } from 'next/dist/server/web/spec-extension/adapters/request-cookies';
import { RequestCookies } from 'next/dist/server/web/spec-extension/cookies';
import { cookies } from 'next/headers';

const logger = new ConsoleLogger('[getAuthTokenServer]', 'DEBUG');

export async function getAuthTokenServer(
  nextServerContext: NextServer.Context = { cookies }
) {
  try {
    let cookieStore: ReadonlyRequestCookies | RequestCookies | undefined;

    if ('cookies' in nextServerContext) {
      cookieStore = nextServerContext.cookies();
    } else if ('request' in nextServerContext) {
      cookieStore = nextServerContext.request.cookies as RequestCookies;
    }

    if (!cookieStore) {
      logger.warn('no cookie store found');
      return;
    }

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
      return;
    }

    const parsedToken = jwtDecode(idToken);

    const isExpired =
      parsedToken.exp && parsedToken.exp * 1000 <= new Date().valueOf();

    if (isExpired) {
      logger.debug('token expired, refreshing');
      const authSession = await runWithAmplifyServerContext({
        nextServerContext,
        operation: (contextSpec) =>
          fetchAuthSession(contextSpec, { forceRefresh: true }),
      });

      logger.debug('authSession', authSession);

      if (!authSession.tokens?.idToken) {
        logger.warn('no token found after refresh');
        return;
      }

      idToken = authSession.tokens.idToken.toString();
    }

    logger.debug('token found, user is logged in');
    return idToken;
  } catch (error: any) {
    logger.error('error', error.message);
    return;
  }
}
