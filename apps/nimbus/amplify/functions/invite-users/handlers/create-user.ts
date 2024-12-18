import { Context, Handler } from 'aws-lambda';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import {
  formatUserName,
  setBrazeUserAttributes,
  setupFirstpromoterAccount,
  upsertUserProfile
} from '../../auth/utils';
import { appsyncClient } from '../../utils/appsync-client';
import { createUser } from '../../utils/cognito';
import { v4 } from 'uuid';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';

export interface CreateUserInput {
  firstName?: string;
  lastName?: string;
  email: string;
  uuid?: string;
}

export interface CreateUserOutput {
  customUuid: string;
  email: string;
}

const USER_POOL_ID = getEnvVarBySuffix(process.env, 'USER_POOL_ID');
const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';

const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'create-user'
});

if (!USER_POOL_ID) {
  logger.error('USER_POOL_ID environment variable is not set');
  throw new Error('USER_POOL_ID environment variable is not set');
}

export const handler: Handler<CreateUserInput, CreateUserOutput> = async (
  event: CreateUserInput,
  context: Context
) => {
  logger.addContext(context);
  logger.info('Received event', { event });

  const { email, uuid = v4(), firstName, lastName } = event;

  const formattedName = formatUserName(
    {
      family_name: lastName,
      given_name: firstName
    },
    logger
  );

  const firstpromoterId = await setupFirstpromoterAccount(
    {
      email,
      firstName: formattedName.given_name,
      lastName: formattedName.family_name,
      customUuid: uuid
    },
    logger
  );

  const newUser = await createUser(
    {
      email,
      userPoolId: USER_POOL_ID
    },
    {
      ...formattedName,
      'custom:uuid': uuid,
      'custom:first_promoter_id': firstpromoterId
    }
  );

  if (!newUser?.Username) {
    throw new Error('Failed to create user');
  }
  logger.info('New user account created', { newUser });

  const username = newUser.Username;

  await Promise.all([
    setBrazeUserAttributes(
      {
        customUuid: uuid,
        firstName: formattedName.given_name,
        lastName: formattedName.family_name,
        email
      },
      logger
    ),
    upsertUserProfile(
      username,
      { displayName: formattedName.name },
      appsyncClient,
      logger
    )
  ]);
  return {
    customUuid: uuid,
    email,
    sub: newUser.Username
  };
};
