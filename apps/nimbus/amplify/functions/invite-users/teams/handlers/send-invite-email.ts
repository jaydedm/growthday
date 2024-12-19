import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { Handler } from 'aws-lambda';
import { brazeAxios } from '../../../utils/braze';
import { Buffer } from 'buffer';
import { EmailTemplatesEnum, sendBrazeEmail } from '../../../utils/email';

export interface SendInviteEmailInput {
  customUuid: string | null | undefined;
  email: string | null | undefined;
}

export interface SendInviteEmailOutput {
  success: boolean;
}

const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';

const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'send-invite-email'
});

export const handler: Handler<
  SendInviteEmailInput,
  SendInviteEmailOutput
> = async (event, context) => {
  logger.addContext(context);
  logger.info('Received event', { event });

  const { customUuid, email } = event;

  if (!email || !customUuid) {
    logger.error('Missing email or customUuid', { email, customUuid });
    throw new Error('Missing email or customUuid');
  }

  logger.info(`Send Braze invite email for userId: ${customUuid}`);

  const token = Buffer.from(email, 'binary').toString('base64');

  await sendBrazeEmail({
    templateName: EmailTemplatesEnum['05_TEAMS_INVITE_NEW_USER'],
    customUuid,
    properties: { token },
    logger
  });

  logger.info(`Successfully send email to userId: ${customUuid}`);
  return { success: true };
};
