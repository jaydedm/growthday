import outputs from '@/__generated__/amplify_outputs.json';
import { authenticateUser } from '@/libs/cognito/authenticate-user';
import { refreshToken } from '@/libs/cognito/refresh-token';
import {
  getUserFromIdToken,
  sessionToToken
} from '@/libs/cognito/session-to-token';
import { User } from '@/types';
import { JWT } from '@auth/core/jwt';
import { OIDCConfig } from '@auth/core/providers';
import dayjs from 'dayjs';
import { produce } from 'immer';
import { decodeJWT } from '@aws-amplify/core';
import upperFirst from 'lodash-es/upperFirst';
import assign from 'lodash-es/assign';
import NextAuth, { AuthError, Session } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';

// Note that environment variables cannot be destructured for client-side usage
// due to the way Next.js handles environment variable exposure. Client-side
// environment variables must be explicitly accessed through `process.env`
// with the appropriate `NEXT_PUBLIC_` prefix.
const APP_URL = process.env.NEXT_PUBLIC_APP_URL;
const AUTH_SECRET =
  process.env.AUTH_SECRET || 'U2DqTNCnyKqU/CGB8GR5aZsptbFT5QpVhubXU0q46GA=';

if (APP_URL) {
  process.env.AUTH_URL = APP_URL;
}

const clientId = outputs.auth.user_pool_client_id;
const userPoolId = outputs.auth.user_pool_id;
const domain = outputs.auth.oauth.domain;
const region = outputs.auth.aws_region;
const issuer = `https://cognito-idp.${region}.amazonaws.com/${userPoolId}`;

const identityProviders = outputs.auth.oauth.identity_providers;

export const { handlers, auth } = NextAuth({
  // To generate a random string, you can use the Auth.js CLI: npx auth secret
  secret: AUTH_SECRET,
  trustHost: true,
  providers: [
    ...identityProviders.map((provider): OIDCConfig<User> => {
      const id = provider.toLowerCase();
      const name = upperFirst(id);

      return {
        id,
        name,
        clientId,
        type: 'oidc',
        client: {
          token_endpoint_auth_method: 'none'
        },
        checks: ['pkce', 'state', 'nonce'],
        issuer,
        wellKnown: `${issuer}/.well-known/openid-configuration`,
        authorization: {
          url: `https://${domain}/oauth2/authorize`,
          params: {
            response_type: 'code',
            client_id: clientId,
            identity_provider: name,
            redirect_uri: `${APP_URL}/api/auth/callback/google`
          }
        },
        profile(profile, tokens) {
          return {
            refreshToken: tokens.refresh_token,
            idToken: tokens.id_token
          } as unknown as User;
        }
      };
    }),
    Credentials({
      name: 'Credentials',
      credentials: {
        username: { label: 'username', type: 'text' },
        password: { label: 'password', type: 'password' }
      },
      async authorize(credentials) {
        try {
          const session = await authenticateUser({
            username: credentials.username as string,
            password: credentials.password as string
          });

          return sessionToToken(session);
        } catch (error) {
          throw new AuthError('InvalidEmailOrPassword');
        }
      }
    })
  ],
  pages: {
    signIn: '/sign-in',
    signOut: '/sign-out'
  },
  jwt: {
    encode: (params) => {
      const idToken = params.token?.idToken ?? '';
      const refreshToken = params.token?.refreshToken ?? '';
      const error = params.token?.error ?? '';

      return `${idToken}|${refreshToken}|${error}`;
    },
    decode: (params) => {
      const [idToken, refreshToken, error] = params.token?.split('|') ?? [];

      return idToken && refreshToken
        ? ({
            idToken,
            refreshToken,
            error
          } as JWT)
        : null;
    }
  },
  callbacks: {
    async session(args) {
      const { session, token } = args;
      if (token) {
        return produce(session as Session, (draft) => {
          draft.error = token.error;
          draft.idToken = token.idToken;
          draft.user = getUserFromIdToken(draft.idToken);
          const decodedToken = decodeJWT(draft.idToken);
          draft.expires = dayjs(
            (decodedToken.payload.exp ?? 0) * 1000
          ).toISOString();
        });
      }
      return session;
    },
    /**
     * Handles JWT creation and refresh logic.
     *
     * @param params - The parameters for the JWT function.
     * @param params.token - The current JWT token.
     * @param params.user - The user object, available on first login.
     * @param params.session - The session object, available on session update trigger.
     * @param params.trigger - The trigger event, can be 'update' or other custom triggers.
     * @returns A promise that resolves to a JWT token.
     * @throws If the refresh token is missing or refresh token fails.
     */
    async jwt({ token, user, session, trigger }) {
      if (user) {
        // First login, use the user object to save token
        console.log(
          '[JWT] First login detected. Returning user object as JWT.'
        );
        return user as unknown as JWT;
      }

      if (trigger === 'update' && session) {
        console.log(
          '[JWT] Session update trigger detected. Merging session data into token.'
        );
        token = assign(token, session);
      }

      if (token?.error === 'RefreshAccessTokenError') {
        return null;
      }

      const decodedToken = decodeJWT(token.idToken);
      // We'll refresh the token 5 minutes before the expiry
      const tokenExpiry = dayjs((decodedToken.payload.exp ?? 0) * 1000);
      const minutesUntilExpiry = tokenExpiry.diff(dayjs(), 'minutes');

      if (minutesUntilExpiry >= 5) {
        // Subsequent logins, if the `idToken` is still valid, return the JWT
        return token;
      } else {
        // Subsequent logins, if the `idToken` has expired, try to refresh it
        if (!token.refreshToken) {
          console.log(
            '[JWT] Missing refresh token. Cannot refresh access token.'
          );
          throw new Error('MissingRefreshAccessToken');
        }

        try {
          console.log(
            '[JWT] Token expired or near expiry. Attempting to refresh token.'
          );
          const session = await refreshToken({
            email: token.email as string,
            refreshToken: token.refreshToken
          });

          const newToken = sessionToToken(session!);
          console.log('[JWT] Token refreshed successfully.');

          return {
            ...token,
            ...newToken
          };
        } catch (error: any) {
          console.log(`[JWT] Error refreshing token: ${error.message}`);
          // The error property can be used client-side to handle the refresh token error
          return { ...token, error: 'RefreshAccessTokenError' as const };
        }
      }
    }
  }
});
