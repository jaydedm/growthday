import {
  CognitoRefreshToken,
  CognitoUserSession,
  CognitoUser
} from 'amazon-cognito-identity-js';
import { revalidateTag, unstable_cache } from 'next/cache';
import { getCognitoUser } from './get-cognito-user';

/**
 * Refreshes the Cognito user session using a refresh token, with caching support.
 *
 * This function attempts to refresh a Cognito user session using the provided refresh token.
 * It uses Next.js's `unstable_cache` to cache the refreshed session, improving performance
 * for subsequent calls with the same parameters.
 *
 * @param {Object} params - The parameters for refreshing the token.
 * @param {string} params.email - The email address of the Cognito user.
 * @param {string} params.refreshToken - The refresh token to use for obtaining a new session.
 * @param {number} [revalidate=1800] - Cache revalidation time in seconds. Defaults to 1/2 hour.
 * @returns {Promise<CognitoUserSession>} A promise that resolves to the new Cognito user session.
 * @throws {Error} If the session refresh fails.
 *
 * @example
 * ```typescript
 * try {
 *   const session = await refreshToken('user@example.com', 'refresh-token-string');
 *   console.log('New access token:', session.getAccessToken().getJwtToken());
 * } catch (error) {
 *   console.error('Failed to refresh token:', error);
 * }
 * ```
 */
export async function refreshToken(
  { email, refreshToken }: { email: string; refreshToken: string },
  revalidate: number = 1800
): Promise<CognitoUserSession> {
  const cacheKey = `refresh-token-${email}-${refreshToken}`;

  return unstable_cache(
    async () => {
      const cognitoUser: CognitoUser = getCognitoUser(email);

      const RefreshToken = new CognitoRefreshToken({
        RefreshToken: refreshToken
      });

      return new Promise<CognitoUserSession>((resolve, reject) => {
        cognitoUser.refreshSession(RefreshToken, (err, session) => {
          if (err) {
            reject(new Error(`Failed to refresh session: ${err.message}`));
          } else {
            resolve(session);
          }
        });
      });
    },
    [cacheKey],
    {
      revalidate,
      tags: [`cognito-refresh-${email}`, 'cognito-refresh-sessions']
    }
  )();
}

/**
 * Invalidates the cache for a specific user's refresh token.
 *
 * @param {string} email - The email address of the Cognito user.
 */
export function invalidateRefreshTokenCache(email: string): void {
  revalidateTag(`cognito-refresh-${email}`);
}

/**
 * Invalidates the cache for all users.
 */
export function invalidateAllRefreshTokenCache(): void {
  revalidateTag('cognito-refresh-sessions');
}
