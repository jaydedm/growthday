import { Context, Handler } from 'aws-lambda';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { findUserByEmail } from '../../utils/cognito';
import { UserType } from '@aws-sdk/client-cognito-identity-provider';

export interface CheckUserExistsInput {
  firstName?: string;
  lastName?: string;
  email: string;
  uuid: string;
  productId: string;
}

export interface CheckUserExistsOutput {
  userExists: boolean;
}

const USER_POOL_ID = process.env.USER_POOL_ID;
const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';

const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'check-user-exists'
});

if (!USER_POOL_ID) {
  logger.error('USER_POOL_ID environment variable is not set');
  throw new Error('USER_POOL_ID environment variable is not set');
}

export const handler: Handler<
  CheckUserExistsInput,
  CheckUserExistsOutput
> = async (event: CheckUserExistsInput, context: Context) => {
  logger.addContext(context);
  logger.info('Received event', { event });
  const { email } = event;

  if (!email) {
    logger.error('Email is required');
    return {
      userExists: false,
      error: 'Email is required'
    };
  }

  const user = await findUserByEmail({
    userPoolId: USER_POOL_ID,
    email
  });

  if (user?.Username) {
    logger.info('User found', { email });
    return {
      userExists: true
    };
  } else {
    logger.info('User not found', { email });
    return {
      userExists: false
    };
  }
};
