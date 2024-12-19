import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { Handler } from 'aws-lambda';
import { EmailTemplatesEnum, sendBrazeEmail } from '../../../utils/email';
import { getUserAttributes } from '../../../utils/cognito';
import type { CheckUserExistsOutput } from '../../handlers/check-user-exists';
import { getEnvVarBySuffix } from '../../../../utils/get-env-var-by-suffix';

export interface SendInfoEmailInput {
  checkUserResult: {
    payload: CheckUserExistsOutput;
  };
}

export interface SendInfoEmailOutput {
  success: boolean;
}
const USER_POOL_ID = getEnvVarBySuffix(process.env, 'USER_POOL_ID');
const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';

const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'send-info-email'
});

if (!USER_POOL_ID) {
  logger.error('USER_POOL_ID environment variable is not set');
  throw new Error('USER_POOL_ID environment variable is not set');
}

export const handler: Handler<SendInfoEmailInput, SendInfoEmailOutput> = async (
  event,
  context
) => {
  logger.addContext(context);
  logger.info('Received event', { event });

  const {
    checkUserResult: { payload: user }
  } = event;

  if (!user.userExists) {
    logger.error('User does not exist');
    throw new Error('User does not exist');
  }

  const userAttributes = await getUserAttributes({
    username: user.username,
    userPoolId: USER_POOL_ID
  });

  const customUuid = userAttributes['custom:uuid'];
  if (!customUuid) {
    logger.error('Missing customUuid', { customUuid });
    throw new Error('Missing customUuid');
  }

  logger.info(`Send Braze information email for userId: ${customUuid}`);

  await sendBrazeEmail({
    templateName: EmailTemplatesEnum['05_TEAMS_INVITE_EXISTING_USER'],
    customUuid,
    properties: {},
    logger
  });

  logger.info(`Successfully sent information email to userId: ${customUuid}`);
  return { success: true };
};
