import outputs from '@/__generated__/amplify_outputs.json';
import { authenticateUser } from '@/libs/cognito/authenticate-user';
import { refreshToken } from '@/libs/cognito/refresh-token';
import {
  jwtFields,
  sessionToToken,
  tokenFields
} from '@/libs/cognito/session-to-token';
import { User } from '@/types';
import { JWT } from '@auth/core/jwt';
import { OIDCConfig } from '@auth/core/providers';
import dayjs from 'dayjs';
import { produce } from 'immer';
import upperFirst from 'lodash-es/upperFirst';
import assign from 'lodash-es/assign';
import omit from 'lodash-es/omit';
import NextAuth, { AuthError, Session } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';

const {
  APP_URL,
  AUTH_SECRET = 'U2DqTNCnyKqU/CGB8GR5aZsptbFT5QpVhubXU0q46GA='
} = process.env;

if (APP_URL) {
  process.env['AUTH_URL'] = APP_URL;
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
        checks: ['pkce', 'state'],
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
          const user = omit(profile, ...jwtFields) as User;
          user.id = user.sub;

          return {
            ...user,
            accessToken: tokens.access_token,
            refreshToken: tokens.refresh_token,
            idToken: tokens.id_token,
            expiresAt: tokens.expires_at
          };
        }
      };
    }),
    Credentials({
      name: 'Credentials',
      credentials: {
        email: { label: 'email', type: 'text' },
        password: { label: 'password', type: 'password' }
      },
      async authorize(credentials) {
        try {
          const session = await authenticateUser({
            email: credentials.email as string,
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
  callbacks: {
    async session(args) {
      const { session, token } = args;
      if (token) {
        return produce(session as Session, (draft) => {
          draft.error = token.error;
          draft.accessToken = token.accessToken;
          draft.idToken = token.idToken;
          draft.expires = new Date(token.expiresAt * 1000).toISOString();
          draft.user = omit(token, ...jwtFields, ...tokenFields) as User;
        });
      }
      return session;
    },
    async jwt({ token, user, session, trigger }) {
      if (user) {
        // First login, use the user object to save token
        return user as unknown as JWT;
      }

      if (trigger === 'update' && session) {
        token = assign(token, session);
      }

      // We'll refresh the token 5 minutes before the expiry
      const tokenExpiry = dayjs(token.expiresAt * 1000);
      const minutesUntilExpiry = tokenExpiry.diff(dayjs(), 'minutes');

      if (minutesUntilExpiry >= 5) {
        // Subsequent logins, if the `accessToken` is still valid, return the JWT
        return token;
      } else {
        // Subsequent logins, if the `access_token` has expired, try to refresh it
        if (!token.refreshToken) {
          throw new Error('MissingRefreshAccessToken');
        }

        try {
          const session = await refreshToken({
            email: token.email as string,
            refreshToken: token.refreshToken
          });

          const newToken = sessionToToken(session!);

          return {
            ...token,
            ...newToken
          };
        } catch (error) {
          // The error property can be used client-side to handle the refresh token error
          return { ...token, error: 'RefreshAccessTokenError' as const };
        }
      }
    }
  }
});
