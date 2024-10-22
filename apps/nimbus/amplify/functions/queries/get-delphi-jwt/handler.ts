import { env } from '$amplify/env/get-delphi-jwt';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { getSecret } from '@aws-lambda-powertools/parameters/secrets';
import { AppSyncIdentityCognito, AppSyncResolverEvent } from 'aws-lambda';
import { importPKCS8, SignJWT } from 'jose';
import { Schema } from '../../../data/resource';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';
import { getUserAttributes } from '../../utils/cognito';

// Initialize logger
const logger = new Logger({
  serviceName: 'GetDelphiJWT',
  logLevel: env.LOG_LEVEL as LogLevel
});

const userPoolId = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');

type DelphiJWTResponse = Schema['getDelphiJWT']['returnType'];

/**
 * Lambda handler for generating a Delphi JWT token.
 *
 * @param event - The event payload coming from AppSync, including identity claims.
 * @returns A promise resolving to the Delphi JWT token response.
 */
export const handler = async (
  event: AppSyncResolverEvent<any>
): Promise<DelphiJWTResponse> => {
  try {
    logger.debug('Processing event', { event });

    // Retrieve the secret from AWS Secrets Manager
    const secretResponse = await getSecret('/shared/secrets/delphi-sso-keys');
    logger.debug('Retrieved SecretKey', { secretResponse });

    if (!secretResponse) {
      throw new Error('SecretString is empty or undefined');
    }

    // Parse the secret string to extract the private key
    let secret: { privateKey: string };
    try {
      secret =
        typeof secretResponse === 'string'
          ? JSON.parse(secretResponse)
          : secretResponse;
    } catch (parseError) {
      logger.error('Failed to parse secret response', { parseError });
      throw new Error('Failed to parse secret response as JSON');
    }

    const privateKey = secret.privateKey;

    if (!privateKey) {
      throw new Error('Private key is missing from the secret');
    }

    const alg = 'RS256';
    const pkcs8Key = await importPKCS8(privateKey, alg);

    // Fetch email if not directly available in claims
    const { identity } = event;
    const { username } = identity as AppSyncIdentityCognito;

    logger.debug('Fetching user attributes from Cognito', {
      username,
      userPoolId
    });
    const userAttributes = await getUserAttributes({ userPoolId, username });

    logger.debug('User attributes retrieved from Cognito', {
      userAttributes
    });
    const userEmail = userAttributes.email;

    if (!userEmail) {
      throw new Error('Email is missing or could not be retrieved');
    }

    logger.debug('Email loaded for JWT generation', { email: userEmail });

    // Generate JWT token
    const token = await new SignJWT({ email: userEmail })
      .setProtectedHeader({ alg })
      .setIssuedAt()
      .setExpirationTime('1h')
      .sign(pkcs8Key);

    logger.debug('JWT token created successfully', { token });

    return { token };
  } catch (error) {
    logger.error('Error during Lambda handler execution', { error });
    throw error;
  }
};
