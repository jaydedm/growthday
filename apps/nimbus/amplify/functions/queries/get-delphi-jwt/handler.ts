import { env } from '$amplify/env/get-delphi-jwt';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { getSecret } from '@aws-lambda-powertools/parameters/secrets';

import { importPKCS8, SignJWT } from 'jose';
import { Schema } from '../../../data/resource';

const logger = new Logger({
  serviceName: 'GetDelphiJWT',
  logLevel: env.LOG_LEVEL as LogLevel
});

type DelphiJWTResponse = Schema['getDelphiJWT']['returnType'];

export const handler = async (event: any): Promise<DelphiJWTResponse> => {
  try {
    logger.debug('Processing event', { event });

    // Retrieve the secret from AWS Secrets Manager
    const secretResponse = await getSecret('/shared/secrets/delphi-sso-keys');
    logger.debug('Retrieved SecretKey', { secretResponse });

    if (!secretResponse) {
      throw new Error('SecretString is empty');
    }

    // Parse the secret string to extract the private key
    let secret;
    try {
      secret =
        typeof secretResponse === 'string'
          ? JSON.parse(secretResponse)
          : secretResponse;
    } catch (parseError) {
      throw new Error('Failed to parse secret response as JSON');
    }

    const privateKey = secret.privateKey;

    if (!privateKey) {
      throw new Error('Private key is not set in environment variables');
    }

    const alg = 'RS256';
    const pkcs8Key = await importPKCS8(privateKey, alg);

    const {
      identity: {
        claims: { email }
      }
    } = event;

    logger.debug('Loaded email from identity', { email });

    const token = await new SignJWT({ email: email })
      .setProtectedHeader({ alg })
      .setIssuedAt()
      .setExpirationTime('1h')
      .sign(pkcs8Key);

    logger.debug('jwt token created', { token });

    return {
      token
    };
  } catch (error) {
    logger.error('Error in Lambda handler execution:', {
      error: error as Error
    });
    throw error;
  }
};
