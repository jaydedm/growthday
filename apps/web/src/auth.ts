import outputs from '@/__generated__/amplify_outputs.json';
import {
  authenticateUser,
  AuthenticateUserInput
} from '@/libs/cognito/authenticate-user';
import { CreateUserInput } from '@/libs/cognito/create-user';
import { refreshToken } from '@/libs/cognito/refresh-token';
import {
  getIdTokenExpiry,
  getUserFromIdToken,
  sessionToToken
} from '@/libs/cognito/session-to-token';
import { User } from '@/types';
import { isNearExpiry } from '@/utils/is-near-expiry';
import { CredentialsSignin } from '@auth/core/errors';
import { JWT } from '@auth/core/jwt';
import { OIDCConfig } from '@auth/core/providers';
import dayjs from 'dayjs';
import { produce } from 'immer';
import startCase from 'lodash-es/startCase';
import NextAuth, { Session } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { createUser } from './libs/cognito/create-user';

class InvalidEmailOrPasswordError extends CredentialsSignin {
  static type = 'InvalidEmailOrPassword';
  code: string = 'InvalidEmailOrPassword';
}

class CustomAuthError extends CredentialsSignin {}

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
const oauth = outputs.auth.oauth;
const domain = (oauth as any).custom_domain || oauth.domain;
const region = outputs.auth.aws_region;
const issuer = `https://cognito-idp.${region}.amazonaws.com/${userPoolId}`;

const identityProviders = oauth.identity_providers;

export const { handlers, auth } = NextAuth({
  // To generate a random string, you can use the Auth.js CLI: npx auth secret
  secret: AUTH_SECRET,
  trustHost: true,
  providers: [
    ...identityProviders.map((provider): OIDCConfig<User> => {
      const id = provider.toLowerCase();
      const name = startCase(id);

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
            redirect_uri: `${APP_URL}/api/auth/callback/${id}`,
            scope: oauth.scopes.join(' ')
          }
        },
        profile(_profile, tokens) {
          return {
            refreshToken: tokens.refresh_token,
            idToken: tokens.id_token,
            accessToken: tokens.access_token
          } as JWT;
        }
      };
    }),
    Credentials({
      id: 'credentials-sign-in',
      name: 'credentials Sign In',
      credentials: {
        email: { label: 'email', type: 'text' },
        password: { label: 'password', type: 'password' }
      },
      async authorize(credentials) {
        try {
          const session = await authenticateUser(
            credentials as AuthenticateUserInput
          );
          return sessionToToken(session);
        } catch (error) {
          throw new InvalidEmailOrPasswordError();
        }
      }
    }),
    Credentials({
      id: 'credentials-sign-up',
      name: 'credentials Sign Up',
      credentials: {
        email: { label: 'email', type: 'text' },
        locale: { label: 'locale', type: 'text' },
        captcha: { label: 'captcha', type: 'text' },
        zoneinfo: { label: 'zoneinfo', type: 'text' },
        isRecaptchaEnabled: { label: 'isRecaptchaEnabled', type: 'text' }
      },
      async authorize(credentials) {
        try {
          const session = await createUser(credentials as CreateUserInput);
          return sessionToToken(session);
        } catch (error: any) {
          const customAuthError = new CustomAuthError();
          const code = error.message?.includes('ACCOUNT_EXISTS_ERROR')
            ? 'ACCOUNT_EXISTS_ERROR'
            : error.code;
          customAuthError.type = code;
          customAuthError.code = code;
          customAuthError.message = error.message;
          throw customAuthError;
        }
      }
    }),
    Credentials({
      id: 'credentials-token',
      name: 'Credentials Token',
      credentials: {
        accessToken: { label: 'accessToken', type: 'text' },
        refreshToken: { label: 'refreshToken', type: 'text' },
        idToken: { label: 'idToken', type: 'text' }
      },
      async authorize(credentials) {
        return {
          idToken: credentials.idToken,
          accessToken: credentials.accessToken,
          refreshToken: credentials.refreshToken
        } as JWT;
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
      const accessToken = params.token?.accessToken ?? '';
      const error = params.token?.error ?? '';

      return [idToken, accessToken, refreshToken, error].join('|');
    },
    decode: (params) => {
      const [idToken, accessToken, refreshToken, error] =
        params.token?.split('|') ?? [];

      return idToken && accessToken && refreshToken
        ? ({
            idToken,
            accessToken,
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
          draft.accessToken = token.accessToken;
          draft.user = getUserFromIdToken(draft.idToken);
          draft.expires = getIdTokenExpiry(draft.idToken);
        });
      }
      return session;
    },
    /**
     * Handles JWT creation and refresh logic.
     *
     * @param args - The parameters for the JWT function.
     * @returns A promise that resolves to a JWT token.
     * @throws If the refresh token is missing or refresh token fails.
     */
    async jwt(args) {
      const { token, user, trigger } = args;
      if (user) {
        // First login, use the user object to save token
        console.log(
          '[JWT] First login detected. Returning user object as JWT.'
        );
        return user as unknown as JWT;
      }

      if (token?.error === 'RefreshAccessTokenError') {
        return null;
      }

      const forcedRefresh = trigger === 'update';

      // We'll refresh the token 5 minutes before the expiry
      const tokenExpiry = getIdTokenExpiry(token.idToken);
      const sessionExpired = isNearExpiry(tokenExpiry);

      if (!forcedRefresh && !sessionExpired) {
        // Subsequent logins, if the `idToken` is still valid and user didn't request for session update, return the JWT
        return token;
      }

      if (!token.refreshToken) {
        console.log(
          '[JWT] Missing refresh token. Cannot refresh access token.'
        );
        throw new Error('MissingRefreshAccessToken');
      }

      // Subsequent logins, if the `idToken` has expired or user requested for session update, try to refresh it
      try {
        console.log('[JWT] Attempting to refresh token.');
        const sessionUser = getUserFromIdToken(token.idToken);

        const session = await refreshToken(
          {
            email: sessionUser.email,
            refreshToken: token.refreshToken
          },
          forcedRefresh
        );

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
});
