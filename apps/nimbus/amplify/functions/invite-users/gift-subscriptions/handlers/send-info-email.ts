import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { Handler } from 'aws-lambda';
import { sendBrazeEmail, EmailTemplatesEnum } from '../../../utils/email';

export interface SendInfoEmailInput {
  user: {
    uuid: string | null | undefined;
    email: string | null | undefined;
  };
}

export interface SendInfoEmailOutput {
  success: boolean;
}

const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';

const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,

  serviceName: 'send-info-email'
});

export const handler: Handler<SendInfoEmailInput, SendInfoEmailOutput> = async (
  event,
  context
) => {
  logger.addContext(context);
  logger.info('Received event', { event });

  const {
    user: { email, uuid: customUuid }
  } = event;

  if (!email || !customUuid) {
    logger.error('Missing email or customUuid', { email, customUuid });
    throw new Error('Missing email or customUuid');
  }

  logger.info(`Send Braze information email for userId: ${customUuid}`);

  await sendBrazeEmail({
    templateName: EmailTemplatesEnum['01_GIFT_INVITE_EXISTING_USER'],
    customUuid,
    properties: {},
    logger
  });

  logger.info(`Successfully sent information email to userId: ${customUuid}`);

  return { success: true };
};
