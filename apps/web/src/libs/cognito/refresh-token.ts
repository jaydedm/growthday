import { ServerCache } from '@/utils/server-cache';
import {
  CognitoRefreshToken,
  CognitoUserSession,
  CognitoUser
} from 'amazon-cognito-identity-js';
import { getCognitoUser } from './get-cognito-user';

type RefreshTokenInput = {
  /**
   * The email of the user.
   */
  email: string;

  /**
   * The refresh token for the Cognito user.
   */
  refreshToken: string;
};

/**
 * Refreshes the Cognito user session using the provided refresh token.
 *
 * @param input - The input containing the email and refresh token.
 * @returns A promise that resolves to a CognitoUserSession.
 *
 * @example
 * ```typescript
 * try {
 *   const session = await refreshToken({ email: 'user@example.com', refreshToken: 'refresh-token-string' });
 *   console.log('New access token:', session.getAccessToken().getJwtToken());
 * } catch (error) {
 *   console.error('Failed to refresh token:', error);
 * }
 * ```
 */
export async function refreshToken(
  input: RefreshTokenInput
): Promise<CognitoUserSession> {
  const cacheKey = `refresh-token-${input.email}`;
  const cache = ServerCache.getInstance();

  // Invalidate cache for credentials so as it is generated with new access token
  // once the token is refreshed
  cache.invalidate(`credentials-identity-${input.email}`);

  return cache.get(
    cacheKey,
    async () => {
      console.log(`[RefreshToken] Refreshing token for user: ${input.email}`);
      const cognitoUser: CognitoUser = getCognitoUser(input.email);
      const refreshToken = new CognitoRefreshToken({
        RefreshToken: input.refreshToken
      });
      return new Promise<CognitoUserSession>((resolve, reject) => {
        cognitoUser.refreshSession(refreshToken, (err, session) => {
          if (err) {
            console.log(
              `[RefreshToken] Error refreshing token for user: ${input.email} - ${err.message}`
            );
            reject(new Error(`Failed to refresh session: ${err.message}`));
          } else {
            console.log(
              `[RefreshToken] Token refreshed successfully for user: ${input.email}`
            );
            resolve(session);
          }
        });
      });
    },
    60
  );
}
